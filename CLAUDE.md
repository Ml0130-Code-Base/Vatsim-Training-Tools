# VATSIM Training Toolset — house rules

Single-file, offline-first HTML training tools for one VATSIM controller working toward
certification at several facilities. Four ARTCCs, ten tools:

| Tool | Facility | Kind | Namespace | Status |
|---|---|---|---|---|
| `ZMP/M98 Training/m98-drill-deck.html` | M98 — Minneapolis approach | terminal, STARS | `DD` | full engine, flown |
| `ZMP/ZMP/zmp-drill-deck.html` | ZMP — Minneapolis Center | en route, ERAM | `ZD` | skeleton |
| `ZMP/R90/r90-drill-deck.html` | R90 — Omaha TRACON | terminal, STARS | `RD` | skeleton + published-track player |
| `ZAU/C90/c90-drill-deck.html` | C90 — Chicago TRACON | terminal | `DD` | Tier 1 + published-track player |
| `ZAU/AZO/azo-drill-deck.html` | Great Lakes, West Wall | terminal | `DD` | Tier 1 + overflight player |
| `ZLC/S56/s56-drill-deck.html` | S56 — Salt Lake approach | terminal | `ZLC` | Tier 1 + published-track player |
| `ZLC/Big Sky/bigsky-drill-deck.html` | Big Sky — BOI + BZN | terminal | `ZLC` | Tier 1 + published-track player |
| `ZID/IND/ind-drill-deck.html` | IND — Indianapolis TRACON | terminal, STARS | `IND` | Tier 1 shell + published-track player |
| `ZID/SDF/sdf-drill-deck.html` | SDF — Louisville TRACON | terminal, STARS | `SDF` | Tier 1 shell + published-track player |
| `ZID/CVG/cvg-drill-deck.html` | CVG — Cincinnati TRACON | terminal, STARS | `CVG` | Tier 1 shell + published-track player |

Each facility has a `CLAUDE.md` with its verified data, engine map and pointers to its open issues:
one per facility under `ZMP/`, one per ARTCC at `ZAU/`, `ZLC/` and `ZID/` (§9). **This file carries what is true everywhere.** Read it before
standing up a new facility or making a structural change to an existing tool. On aviation
data the facility file always wins; on architecture this one does, and a real disagreement
between them is a bug in one of them.

**Only M98 has been flown.** Everything else is a skeleton, and the word is load-bearing:
the frame is real and cited, the geometry is not carried, and the tool renders the
difference rather than hiding it. The three ZID decks also carry a player that flies each
strip along its published CIFP track (§3), but nobody has flown a session on it and it
grades nothing.

`claude_CRC_Platform_Reference.md` sits alongside this file: what STARS and ERAM can actually
do in CRC, transcribed from `docs.virtualnas.net` on 2026-09-01. **Read it before designing a
drill** — a drill that grades a decision the client cannot express is grading the wrong thing.

`claude_Community_Geometry_Sources.md` sits alongside it: where sector geometry can be obtained
from **outside** the facility document sets — VATGlasses, SimAware TRACON and VAT-Spy — what
each actually contains, how far each may be trusted, and under what licence. Pulled and
verified 2026-09-02. **Read it before writing anything spatial into a tool**, and see §7.

`claude_vNAS_Source_Reference.md` sits alongside both: the vNAS public data, including the **video-map
GeoJSON that §7 said did not exist** (2026-10-22), how `tools/vnas/vnas.pl` pulls it, what it was
measured to hold and where it is older than the community sources. **vNAS is the primary geometry
source** (owner, 2026-10-22); read that file before saying vNAS lacks anything.

`openspec/` sits at the root beside all of them: the behaviour contract for the tools and the plan
for each change, adopted 2026-11-18 (owner). **What it may and may not hold is §5.1**, and how a
change relates to an issue and to a commit is §14.

---

## 1. The invariants

These hold in every facility, at every tier of maturity. Everything else in this file is
technique; this section is the contract.

1. **Never invent aviation data.** Every operational number traces to a document and a
   paragraph. The citation travels with the value — into the reference markdown, into the UI
   beside the number, and into the commit message that added it. **If a number cannot be
   cited, the slot stays empty.** Declared exceptions are written down at the point of use:
   the six AZO field coordinates come from public airport data so the scope has something
   real to plot, and they say so in the file and in the data map.

2. **Empty is a state the tool displays.** A gap the tool renders is a gap someone can close.
   A gap the tool hides is one that gets discovered mid-drill, by a trainee who has already
   learned the wrong thing. Every tool carries a registry of what it knows and what it does
   not — see §5.

3. **The engine never asserts what it cannot know.** With no boundaries the tool does not
   claim a boundary was crossed; with no route geometry it does not claim a crossing
   restriction was missed. Where a check is weaker than it looks, the UI says
   *"reminder, not a judgement."*

4. **A standing training item is an observed shortfall, not a document-derived guess.**
   `STANDING` is `[]` in every skeleton and the smoke test asserts it. Document-derived
   material goes on a **candidate watch list**, fenced, in the OJT review file, and is never
   copied into `STANDING`. M98's five items came from watching one controller work one
   metroplex — they are facts about M98 sessions, not facts about terminal control, and
   importing them anywhere else fabricates a training history.

5. **One copy of every operational number.** The first script block exposes a single
   `window.<NS>` object; every downstream block reads through it and never keeps a second
   copy. That is what stops a fix, a floor or a frequency from drifting between blocks.

6. **Single file, no build step, no dependencies, offline-first.** Vanilla, ES5-flavoured JS.
   The Google Fonts link is the only external reference in the markup and every page is fully
   functional without it. **Every tool must work end to end from `file://` with the machine
   offline.** A tool may carry exactly one network call — the D-ATIS fetch, as at M98, the
   other decks that read a broadcast, and the three ZID decks (2026-10-20) — and it is optional
   by construction: never on a path the tool needs, every failure hands straight to the paste
   box, and the parser it feeds is the same one paste uses. That is the test any future
   network idea has to pass. Don't add a second one: a METAR fallback or a second host is one.

7. **The reference markdown is authoritative.** `claude_*.md` wins over anything hardcoded in
   HTML when the two conflict. Fix the HTML.

8. **Never write a literal closing script tag inside a script block.** It breaks the page and
   it breaks the smoke-test harness, which splits blocks on that tag.

---

## 2. What a facility folder contains

The full set, as it exists at M98 and R90/ZMP. A new facility does not need all of it on day
one — see the maturity ladder in §3 — but this is the target shape, and the file names are
part of the contract, because the tools and the other reference files address each other by
name.

```
<FAC>/
├── CLAUDE.md                              facility data, engine map, roadmap
├── <fac>-drill-deck.html                  the tool
├── <deck>-block.html                      the blocks alone, paste material —
├── drill-builder-block.html               regenerate from the main file, never edit separately
├── smoke-test.mjs                         node smoke-test.mjs <fac>-drill-deck.html
├── claude_Source_Documents_Index.md       the manifest: what was pulled, effective dates,
│                                          page counts, WHICH PAGES ARE PICTURES, pull recipe
├── claude_<FAC>_SOP_Reference.md          the governing order, transcribed by paragraph
├── claude_<FAC>_<NBR>_LOA_Reference.md    one per interface that matters
├── claude_<FAC>_CIFP_Procedures.md        published SIDs, STARs and approaches from the
│                                          FAA coded source — §10.1. WRITE IT EVEN WHEN THE
│                                          ANSWER IS "no field here has one"
├── claude_<FAC>_Gap_Analysis.md           what the documents do not answer, ranked
├── claude_<FAC>_Drill_Format.md           how the coach frames and runs a drill here
├── claude_<FAC>_OJT_Session_Review.md     intake template until a session is flown
├── claude_<FAC>_AI_Practice_Log.md        the drill ledger, mirroring PRIOR
├── claude_<FAC>_TTS_Voicing.md            written → spoken forms
├── claude_US_Carrier_Callsigns.md         copied verbatim
└── source-docs/                           PDFs + txt/ pdftotext -layout extractions
```

**Shared reference documents are copied, not linked.** `claude_US_Carrier_Callsigns.md` is
byte-identical in three folders under `ZMP/` and once each at `ZID/_shared/`, `ZAU/_shared/` and `ZLC/_shared/`, `claude_Enroute_vs_Terminal_Reference.md` in two, and
`claude_ZMP_Handoff_ID_Reference.md` in three (`ZMP/ZMP/`, `ZMP/R90/`, `ZMP/M98 Training/`), on
purpose: no facility folder may depend on another folder's files, because folders get worked
on, moved and cleared independently. **The cost is that a change to a shared doc must land in
every copy in the same commit** — the one commit permitted to cross an ARTCC boundary, and it
carries nothing else (§14). Check with `md5sum` before assuming they are still in sync.

Cross-facility material that is genuinely one thing lives at the ARTCC level:
`ZLC/_shared/` for the position and frequency reference the whole centre uses,
`ZMP/_vnas/ZMP_vnas.json` for the facility record that describes the ARTCC and its children.

---

## 3. The maturity ladder

Three tiers exist in the repo today. Knowing which tier a facility is at tells you what is
reasonable to ask of it and what the next unit of work is.

**Tier 0 — reference and selector.** A cited reference markdown, a tool that resolves
positions, frequencies and the combining chain, and a rendered statement of what is missing.
No traffic, no clock, no grading. *No deck sits here any more: ZLC Big Sky, ZLC S56, ZAU AZO and ZAU C90 left on 2026-10-28.*

**Tier 1 — data spine and shell.** Everything above, plus the full reference layer (drill
format, OJT intake template, empty practice log, TTS voicing, gap analysis), the three-page
architecture, `localStorage`, and a smoke test that asserts the spine and asserts the
emptiness. Still no traffic model. *ZMP, R90, and since 2026-10-28 ZAU C90, ZAU AZO, ZLC S56 and ZLC Big Sky (issues #42, #46). C90 asserts 128 checks, AZO 108, S56 124 and Big Sky 135, run in the browser runner on 2026-12-21; Big Sky persists since issue #45 but has no notes layer.*

**Tier 2 — engine.** A real-time tick, aircraft objects, a multi-clause transmission parser,
deterministic grading tagged to standing items derived from flown sessions, a notebook that
tallies exposures and staleness across one ledger. *M98 only.*

**Tier 1 with a published-track player (owner decision, 2026-10-27, issue #76).** The owner
asked for every deck besides M98 to feel like M98 on *Set up a drill* and *Fly it*, and chose
interface parity plus a shared engine that flies each strip along the facility's own CIFP
ladder. That waives the gate below **for what CIFP itself publishes and nothing else**: the
clock, the published crossings and the published speeds. A drill may also schedule a special observation or landline calls: notices the author typed, fired once by the clock, never graded, and a configuration change does not re-plan a strip already flying. It adds no boundary, no sector owner,
no handoff grading and no wind; `STANDING` stays `[]`; every check says *"reminder, not a
judgement"*. Two masters carry it, `fly-block.html` and `drill-block.html`
(`claude_Fly_Block_Reference.md`). *IND, SDF, CVG, R90, Big Sky, C90 and S56 today, and AZO for overflights only (CIFP codes no procedure at its fields); ZMP Center is the rest of issue #76.*

**The jump from 1 to 2 is gated on geometry and on a first OJT session, in that order** — and
neither is a coding task. See §7 and invariant 4. The player above does not make a deck Tier 2:
Tier 2 is grading against standing items derived from a flown session.

---

## 4. The tool shell

**Blocks.** Every `<script>` in the page is an extension block, in dependency order. The
first is the deck: data spine, resolution functions, `window.<NS>`, and a `<NS>.hooks` array
called at the end of every render or tick. The second is the builder: it guards on the deck's
namespace and **returns early if it is absent**. New features go inside an existing block or
as a new block after them. The markup outside the blocks — topbar, hero, empty `#modnav`,
footer — is chrome, and the blocks mount everything else. Leave the chrome alone without an
explicit ask.

**Five master blocks live at the repository root and are copied into decks byte for byte:**
`strip-block.html` (the flight-strip row and the 50-strip ceiling on a drill, `claude_Strip_Block_Reference.md`),
`fly-block.html` (the *Fly it* player: clock, scope, transmit box, feed, debrief, flying each strip along its
published CIFP track) and `drill-block.html` (the *Set up a drill* builder: seeded generator, per-strip
transition, saved drills, JSON) — both in `claude_Fly_Block_Reference.md`, 2026-10-27, **in the three ZID decks, R90, Big Sky, C90, AZO and S56 only**,
`routedraw-block.html` (M98's *Routes drawn* bar — open procedure, all STARs, all SIDs, all SIDs + STARs,
off — on a deck's plot, trimmed to the flow in force, `claude_RouteDraw_Block_Reference.md`, 2026-10-20) and
`datis-block.html` (the D-ATIS reader that finds the flow and sets the frame,
`claude_DATIS_Block_Reference.md`, 2026-10-20). Each is preceded in the deck by a
small facility contract and is checked with `diff`, never by file date. The route-draw block needs the
procedures block under it, so it belongs in every deck that carries one. **Only the three ZID decks have the route-draw and
D-ATIS masters today; no other deck does yet, and M98 keeps its own layer and D-ATIS code.** The D-ATIS master
carries two landing grammars the older shared reader lacks, so "the other decks' reader" and "the master"
are not the same code — see the reference.

**Namespace: one per tool, derived from the tool, never reused.** The whole point is that a
paste-merge cannot silently bind the wrong engine to the wrong data. `DD` belongs to M98;
`RD` and `ZD` were chosen precisely to avoid it. See §9 for the collision that already exists.

**Three pages, not one scroll.** Sections mount in workflow order and are then moved into
view wrappers by `buildPages()`: **Set up a drill** · **Fly it** · **Notes and log**. The
switcher is named for the tool (`ddbPage`, `rdPage`, `zdPage`, `zlcPage`, `indPage`, `sdfPage`, `cvgPage`;
C90 and AZO still use a bare `page`). The third page is named for what the deck has: *Notes and map* at
C90 and AZO, *What this tool knows* at Big Sky (§9). Placing a strip or
loading a drill jumps to Fly, *build a drill for this* jumps to Set up. **Section ids survive
the move**, so anything that looks one up still works.

**Design system, copied verbatim.** `--bg --panel --panel2 --ink --dim --dim2 --line --green
--amber --red`, `--display --body --mono`. Dark radar aesthetic. **No new fonts, no new accent
colours.** New CSS classes are namespaced to the tool: `dd-`/`ddb-`, `rd-`/`rdb-`,
`zd-`/`zdb-`, `zlc-`. **One owner-approved exception (2026-10-22): M98's SID tracks carry a
ten-SID palette** (`SID_HUES` in the M98 deck: eight hues, two reused by non-conflicting SIDs), used on SID tracks and their key and
nowhere else — an exception for that one job, not licence for another tool to add accents.

**Persistence.** `localStorage` under `<tool-file-basename>-v1`, wrapped in try/catch. Where
storage is unavailable — some `file://` and sandboxed contexts — the tool still works in
memory **and says so on the page**; the Markdown or JSON export is the real fallback. There is
no server. **Never put a status word like `skeleton` in the storage key**: the key outlives
the status, and renaming it later silently orphans everything the trainee wrote. **A deck with the
drill master keeps its saved drills under a second key, `<basename>-fly-v1`**, so a corrupt drill
list can never sit in the way of the notes and the practice log (issue #70).

**Interface language.** Full terminology, sentence case, no new abbreviations. Domain
abbreviations are fine — TRACON, ARTCC, STARS, ERAM, LOA, SOP, STAR, SID, MVA, PACP, AIT,
position symbols, sector numbers.

---

## 5. The honesty machinery

Three registries exist, invented at three different facilities. They are the same idea at
three layers, and a mature tool wants all three.

**`SLOTS` — what the tool knows** (ZAU). Every data slot with a state (`verified` / `partial`
/ `empty`), the document that fills it, and a note. It renders as the *"What this tool knows"*
page. **Adding data means moving a slot's state and filling the table it names, in the same
commit.** This is the best of the three and it should be the default for a new tool.

**`OPEN_Q` — what the documents do not answer** (ZLC S56). The questions the source set
genuinely cannot settle, listed on the page **with the reason each is unanswerable**, so a
note filed against one is the thing that closes it. Distinct from `SLOTS`: a slot is a missing
value, an open question is a missing *fact about the facility*.

**`STANDING` — what the trainee is being graded on.** Empty everywhere but M98, asserted empty
by the smoke test, and it stays that way until a session is flown. Every grading `log()` call
carries the id of the item it exercises; **add the tag whenever you add a grading rule, or the
item silently stops being scored.**

**The notes layer is the intake path for the next version of the tool, not a scratchpad.**
C90's rail hangs a *"+ student note"* affordance on every panel, table and empty slot with a
`data-note` anchor — adding a section means giving its panel a `data-note` attribute, and
`mountAllRails()` finds it. Notes are typed (note, correction, question for the instructor,
change the tool) and export as Markdown **addressed to the anchor**, with the slot's state and
source document printed under the heading, so a note about the capture-point table arrives as
`## capture` and folds straight into the reference markdown. **When a note is confirmed,
promote it into the reference markdown and cite who confirmed it** — then the tool's data may
trust it. Never promote an unconfirmed note.

**The gap analysis is the offline half of the same machinery**, and it has a settled shape:

- **Part 1 — what the owner has offered to supply, ranked by training value.** Phrased as asks
  a person can actually answer, most valuable first. This is the part that gets read.
- **Part 2 — not stated in any document**, and not recoverable by anyone.
- **Part 3 — unread because it is a picture.**
- **Part 4 — conflicts and as-written anomalies, preserved rather than corrected.**
- **Part 5 — what is fully covered and needs nothing.** Worth writing; it is what stops the
  next session re-litigating settled ground.

### 5.1 OpenSpec — the behaviour contract, and what it must never hold

Adopted 2026-11-18 at the owner's request (issue #80); the decisions are in
`openspec/changes/archive/2026-11-18-adopt-openspec/design.md`. `openspec/config.yaml` turns the rules below into rules on each artifact. The OpenSpec
skills are installed per user, so the tree carries no skill files.

**Three kinds of document, three kinds of authority.** Reference markdown (`claude_*.md`) is
authoritative for aviation data (invariant 7). `openspec/specs/` is authoritative for **tool
behaviour**: what a deck or a master block does and what it refuses. This file and the facility
`CLAUDE.md` files are authoritative for architecture and process. A spec and this file disagreeing
on architecture is a bug in one of them. **Process rules are never specs**: where data comes from,
issue hygiene and commit boundaries stay here.

**A spec never states an aviation value.** It names the slot or table and cites the reference file
that holds it. *"The deck SHALL show each position's frequency from
`claude_ZLC_Positions_Reference.md`"*, never the frequency. Invariant 5 is the reason: a spec
stating a crossing altitude is a third copy that no CIFP roll updates. A tool's own constants
(storage keys, block counts, namespaces) may be stated, because the spec is where they are decided.

**The layout.** Root-level capabilities are `deck-shell/` (§1, §4), `honesty/` (this section),
`masters/{strip,fly-player,drill-builder,route-draw,datis-reader}/`, `pipelines/{cifp,vnas}/` and
`site-publishing/`. Facility capabilities sit under `zmp/ zau/ zlc/ zid/`, one folder per deck
(`zlc/big-sky/`: path segments are kebab-case). A facility spec carries only what is particular to
that facility and never restates a master or `deck-shell` requirement.

**How existing behaviour gets in.** Through baseline changes: ADDED requirements written from the
block reference and the harness, no tool change, archived on landing. **Written so far (2026-12-21):** the
five masters, `deck-shell`, `honesty`, `pipelines/cifp`, and one facility spec, `zmp/m98`. **Not yet
written:** `pipelines/vnas` and `site-publishing` (issue #80). **Facility specs are written only when
facility work touches them, never in bulk**, because a bulk backfill would be written from the code,
and the code is what a spec exists to check.

**Every scenario names its proof**: the harness check that asserts it, *"checked by driving the
page"*, *"unverified"*, or *"contradicted by #N"* where a deck is known not to do it yet and the issue
is open. That is invariant 2 applied to the specs: a gap a spec shows is one
someone can close.

---

## 6. Source documents

**Write `claude_Source_Documents_Index.md` first, before any reference file.** It is the
manifest: local filename, document title, effective date, page count, whether there is a text
layer, and **the curl recipe that reproduces the pull.** Verify PDFs on `%PDF` magic bytes and
count pages from form feeds in the extraction.

Whether the PDFs are committed is a facility choice — ZLC and ZMP commit them, ZAU
deliberately does not ("the PDFs are the facility's to distribute, and the tool does not need
them at runtime"). **The invariant is that the index makes the pull reproducible**, not that
the bytes are in git. Be aware of the cost: the committed sets are ~90 PDFs and growing.

### The extraction traps, all of which have already bitten

- **`pdftotext -layout` versus `-raw`.** Layout preserves tables; raw preserves reading order.
  The AZO 2-2 position table shifts its sector-name column by one row under `-layout`, and
  only the raw reading order pairs each name with its own callsign. **Try both.**
- **Tall rows split a table across lines.** All three ZLC documents with position tables render
  the left columns taller than the right, so the name column and the frequency column come out
  on different lines. **Reading a row straight across gives the wrong frequency.** The twenty
  ZLC frequencies were recovered by re-pairing on order and confirming against the narrative
  paragraphs, which state each one in prose. **Take a frequency from a narrative paragraph or
  from the reference markdown — never from a raw table extraction.**
- **The URL lies about the revision.** R90's 7220.10B CHG 2 is served from a path that still
  says `7220.10A`; vZAU filenames carry a Unix-millisecond upload stamp that changes on
  revision, so a 404 means the document was updated rather than that you typed it wrong.
  **Trust the title inside the document, not the URL.** Percent-encode spaces or the request
  404s.
- **The same file under two names.** `ZMP/R90/source-docs/ZMP_R90_LOA.pdf` is byte-identical to
  `ZMP/ZMP/source-docs/LOA_ZMP_R90.pdf`. Both stay, because neither folder may depend on the
  other's.
- **Document libraries fight plain fetches.** The vZAU library is a JS app that returns 403,
  but the files it links are served straight off object storage and download unauthenticated;
  all five tabs render into one DOM, so a single page load lists everything.

### Two sources, and what to do when they disagree

Get a second independent source when one exists. The vNAS facility record
(`https://data-api.vnas.vatsim.net/api/artccs/<ID>`) is the machine-readable one, and it is
sometimes the *only* source: R90's airport inventory appears in no R90 document, and ZMP's
sector-to-neighbour adjacency map exists nowhere else. **Single-sourced values are flagged as
such wherever they are used.**

**Conflicts are named, not resolved.** ZMP's SOP and vNAS disagree on four sector frequencies
(13, 24, and 22/25 exactly transposed). The reference markdown carries **both columns**, the
tool must not silently pick one, and a drill may not quote one of those frequencies without
saying which source it came from. The same rule preserves as-written anomalies: R90's
cancellation line names an order number the document does not have, and that is recorded, not
corrected.

---

## 7. Geometry — the standing blocker at ZMP, and no longer at ZLC or ZAU

**In the facility documents, the boundaries are pictures everywhere.** Not one R90 sector
boundary is described in words anywhere in its document set. Every ZMP sector map, the
high-sector chart and the approach-sector chart are images. Every ZLC airspace appendix is a
chart image. C90's Appendices B through G are chart images, and so are the AZO SOP's two West
Wall appendices and the airspace attachments to both AZO LOAs. The vNAS ARTCC record's
`eramConfiguration.sectors` carries only `{id, sectorId, name}` — no polygon, no stratum
(re-probed 2026-09-02).

**vNAS publishes the facilities' own video-map GeoJSON, and this file said it did not until
2026-10-22.** The 2026-09-01 probe tried guessed paths and every one 404'd; the real one is
`https://data-api.vnas.vatsim.net/Files/VideoMaps/{ARTCC}/{ulid}.geojson`, unauthenticated, with the
ULID in `videoMaps[]` of the record we already hold. **Owner decision, 2026-10-22: vNAS is the primary
geometry source, then VATGlasses, then SimAware** — it is what the facilities edit when something
changes. Read `claude_vNAS_Source_Reference.md` before using it; four things in it are load-bearing:

- **The maps are lines with no altitude**, full of sentinel points, and a facility outline is found
  among them, not handed over. Altitude strata stay with VATGlasses (ZLC and ZAU); the precedence
  is per slot.
- **Where an outline was found it is the same polygon SimAware carries** (M98, R90 Omaha, AZO, CVG,
  to a tenth of a mile). That is one source seen twice, not two confirmations.
- **A map is dated and can be older than the facility's last change.** The IND and SDF outline maps
  (2024) disagree with the SimAware rings (2025-03) by up to about eleven miles (SDF) and eight (IND), and the SOPs record a
  boundary update on 2025-02-03 between them. Named, not resolved.
- **An owner-supplied boundary is not outranked by the change on its own.** The M98 ring stays the
  owner's until the owner moves it, as the Rochester segment was moved in #59.

**A community source closes the gap for ZLC and ZAU, and not for ZMP.** VATGlasses publishes
sector polygons **with altitude stratums and ownership chains** for both, and nothing at all
for ZMP. SimAware publishes a lateral facility footprint — no altitudes — for all of our
facilities. Both were pulled and verified on 2026-09-02; the coordinate decode was confirmed
against six known field positions, and all twenty ZLC frequencies in
`claude_ZLC_Positions_Reference.md` matched. **Full detail, licence terms and pull recipes in
`claude_Community_Geometry_Sources.md` — read it before using any of it.** Three things about
it are load-bearing:

- **Handoff IDs never come from these sources.** VATGlasses carries none — its positions have
  only `callsign`, `colours`, `frequency`, `pre`, `type`, and its airspace keys are display
  handles that merely *resemble* ERAM sector numbers. **Anything handed off from a STARS
  facility takes its ID from vNAS**, via `claude_ZMP_Handoff_ID_Reference.md`. Owner rule,
  2026-09-02.
- **The ZLC and ZAU datasets are owned by their vARTCCs**, not by the VATGlasses team —
  upstream `Owners.xlsx` names the manager for each, and locally managed sets *"receive
  periodic bulk updates when local sector files change."* **These polygons come from the
  facility's own sector file**, which is the `.sct2` lineage the third path below is asking
  for. That is why they may be used.
- **SimAware is facility-maintained too, and this file had that wrong until 2026-09-23.** Its
  README gates every merge on a **verified Region / Division / FIR-ARTCC staff account** — *"PRs
  from non-verified accounts will NOT be merged"* — with GIS screenshots and AIP documentation
  expected on a boundary change. That is a stricter gate than VATGlasses' spreadsheet, not a
  missing one. **It still publishes no licence and is still only good to a couple of miles**, so
  it sits below an owner-supplied boundary; the owner moved the M98/RST boundary onto it on
  2026-09-23 (issue #59).
- **Licence: VATGlasses is CC BY-NC-SA 4.0; SimAware publishes none.** The owner has decided to
  use the VATGlasses boundaries (2026-09-02). **Attribution is mandatory in the tool's UI, not
  just in a markdown file**, and share-alike binds any block the polygons land in. The ZLC and
  ZAU datasets are vendored at `ZLC/_shared/source-vatglasses/` and
  `ZAU/_shared/source-vatglasses/`, each with an `ATTRIBUTION.md` and a pinned commit.
  **SimAware stays unvendored.**
- **ZAU's terminal facilities are a footprint and a ceiling, not a sectorisation.** C90 is one
  polygon surface–FL150 shared by four positions; AZO is one polygon surface–FL100 shared by
  three. Enough for *inside, and under the lid*; **not** enough for *which sector owns this*.
  AZO's six West Wall sector boundaries stay empty — **but vNAS lists an `AZO SECTORS` map (56 lines,
  pulled and not yet read as sectors)**, and its record names six AZO sectors where VATGlasses has three.
- **ZLC's geometry carries the flow branch.** The runway gate on each block is the
  configuration selector: `KSLC 34L/R,35` is North Flow and `16L/R,17` is South, `KBOI 10L/R`
  is East and `28L/R` is West. Decoded per sector in
  `ZLC/_shared/claude_ZLC_Sector_Geometry_Reference.md`.

**ZID has a lateral outline and nothing else (2026-10-18, wired in 2026-10-19).** VATGlasses has **no ZID
dataset** — the upstream listing carries zab, zak, zau, zeg, zhn, zhu, zjx, zlc, zma, zny, zoa, zob and
others, not zid. SimAware publishes a lateral outline for IND, SDF and CVG with no altitudes and no
licence, and **the owner moved the three decks onto it on 2026-10-19**, as M98/RST was moved in #59: it is
carried as `FOOTPRINT`, partial, below the SOP diagrams and below anything the owner supplies, with the
two-mile figure stated and flagged as unchecked at ZID. **It gives no sector split, flow or ceiling, so the
sector-boundary slots stay empty.** **The Indy Center SOP diagrams are SVG, not raster**, in the saved
pages — a measurable source that has not been measured, so a lead and not a path. Details in
`ZID/CLAUDE.md` and `ZID/_shared/claude_ZID_Sector_Geometry_Reference.md`.

**M98 and R90 now have a lateral outline from vNAS and nothing else (2026-10-22).** M98's is the
nine-vertex closed line `M98 106 AIRSPAC`; R90's Omaha ring sits inside `R90 001 MAIN`. Neither gives
a sector split, and no map has been identified as one. Detail in
`ZMP/_vnas/claude_ZMP_vNAS_Geometry_Reference.md`. Before 2026-10-22, two paths had actually worked
for them, and both remain valid:

1. **Carve the images out of the PDF and measure them.** This is how the M98 DDA polygon was
   recovered — the chart pages were extracted as embedded JPEGs and measured, good to about
   half a mile and stated as such. It needs a rasteriser, and **there is none on the owner's
   machine** (`pdftoppm`, `pdfimages`, ImageMagick, Ghostscript and Python are all absent;
   `pdftotext`, `perl` and `curl` are present).
2. **Owner-supplied points.** The M98 lateral boundary came in as nine MSP radial/DME pairs.
   This is what Part 1 of every gap analysis is for.

**The third path was answered by the public endpoint above, not by an export.** CRC video maps are
authored in **GeoJSON**, stored centrally per ARTCC, and converted from the facility's legacy `.sct2`
with FE Buddy — and the stored copies turn out to be downloadable by anyone. What that does not
supply is a **sector split we can identify**: the maps are drawings, titled by the facility, and
finding the one that is a boundary is the work (`claude_vNAS_Source_Reference.md` section 5). So the
ask to a facility data admin survives in a narrower form — *"which map is the sector boundary for
X?"* — and issue #52 should be read that way. Keep the owner-supplied-points ask in place where no
map has been identified.

Until geometry exists: **nothing spatial gets built, and the engine says so** (invariant 3).
Pick drill targets that need no geometry — R90's scratchpad encoding and STAR-gap heading
bands, ZMP's AIT and Data Block Coordination conditions. Those were chosen for exactly this
reason and they are the model for a new facility's first drill.

**Where geometry now exists, it is still second-tier and the tool must say so.** Community
polygons are drawn by a volunteer from the same charts we cannot read — surveyed by nobody.
They carry a stated tolerance the way the traced M98 DDA polygon states half a mile: SimAware's
footprints agree with the owner-verified M98 boundary to within about two miles, and that is
the number to quote. **An owner-supplied or facility-exported boundary always supersedes one of
these, and must never be overwritten by one.**

---

## 8. Voice, and the drill frame

**The owner listens to drill responses through text-to-speech, so written form is spoken
form.** Every facility carries a `claude_<FAC>_TTS_Voicing.md` table of written → spoken
identifiers, and `claude_US_Carrier_Callsigns.md` for digit grouping, registration spelling
and *"zero, never oh"*. Runway designators are expanded — `32L` is "three two left", never
"thirty-two left". Frequencies go digit by digit with "point": `124.0` is "one two four point
zero", never "one twenty-four".

**Where a pronunciation is unknown, write the identifier as-is and do not invent a phonetic
spelling.** A wrong pronunciation that sounds confident is worse than a flat one, because it
gets learned. All five Omaha STAR names are currently unspecified and will mispronounce; that
is recorded as a live ask rather than papered over.

**The drill frame is facility-shaped, and the coach states it before traffic.** M98's frame is
*configuration · wind · flight category · seat · towers open*; R90's is *position · flow · the
ceiling over this area · whether the STARs are active*; ZMP's is the sector and who else is
open. When writing a new `claude_<FAC>_Drill_Format.md`, start from the nearest existing one,
say explicitly which sections it inherits, and then **name the frame elements the parent does
not have** — that short list is the most useful paragraph in the file.

Two rules hold in every drill format: **the coach sets the weather and the flow follows from
it** (flow is wind-driven, not a free pick), and **do not manufacture conflicts** — at a
facility with no geometry, any claim about who owns a piece of sky is unfounded.

---

## 9. Known divergences, and which way to settle them

Real inconsistencies across the repo today. None is urgent; each should be settled the next
time the relevant tool takes structural work, and **none should be fixed as a drive-by.**
**The divergence is recorded here; the work that settles it is an issue** (section 14) — this
section says what is true, not what to do about it next.

- **`DD` is used by three tools** — M98, C90 and AZO. The rule that produced `RD` and `ZD`
  exists because a paste-merge binding the wrong engine is hard to spot, and C90 and AZO are
  both ZAU terminal tools, which is exactly the risky case. Issue **#41** carries the rename, and why it waits
  for structural work rather than going in as a drive-by. The CSS prefixes can stay.
- **`window.ZLC` is shared by two tools** with a `facility` discriminator (`'BIGSKY'` /
  `'S56'`). Defensible — they are never on the same page — and it stopped being a
  divergence on **2026-09-06**: every block in both decks now guards on the discriminator
  rather than on there being only one ZLC tool loaded.
- **Storage keys.** All ten tools use `<basename>-v1`, S56 included — its key was renamed off the
  status word and the deck still reads `zlc-s56-skeleton-v1` once, to migrate. **Big Sky had no
  persistence at all until 2026-10-28** (issue **#45**): it now keeps the frame (area, open sectors, seat,
  flows) under `bigsky-drill-deck-v1` key `deck`, beside the weather reader's `wx`, and saved drills under
  `bigsky-drill-deck-fly-v1`. It has no notes layer yet, so nothing else is stored.
  Don't ship another key with a status word in it.
- **ZAU and ZLC had no drill-format, OJT-intake, practice-log or TTS layer and no smoke test until
  2026-10-28**, when C90, AZO, S56 and Big Sky each gained the five reference files and a harness (issues
  **#42** and **#46**). **None of the four has a `PRIOR` array**: C90 and AZO keep their debriefs in
  `ddb.state.entries`, S56 and Big Sky keep no drill ledger at all, so their practice log is the only one. The
  four `smoke-test.mjs` files have run only in the browser runner.
- **The notes layer exists at C90 and the three ZID decks (anchored rail) and at S56 (typed notes
  against `OPEN_Q`), and not at AZO or Big Sky.** AZO has the practice-log half without the rail. **Copy
  the C90 rail rather than reinventing it** — issues **#43** (AZO) and **#45** (Big Sky).
- **Six decks carry an observation fetch that invariant 6 forbids.** R90, ZMP Center, C90, AZO, S56 and
  Big Sky call `api.weather.gov` for a field with no D-ATIS, beside the D-ATIS call. Whether to remove it
  or to change the invariant is the owner's decision, issue **#72**; until then neither is fixed.
- **S56's copy of the master strip block was one revision behind, and caught up 2026-09-06.**
  The block had gained a `track` flag separating *this deck's engine can fly it* (`flies`) from
  *the published ladder is carried* (`track`); it landed everywhere but S56, which was being
  worked in another session where a concurrent edit would have lost one side. **All five copies
  — R90, C90, AZO, S56, Big Sky — are now byte-identical to `strip-block.html`**, checked with
  `diff`, and that is the check to re-run before assuming it. **S56 has had a procedures block since `203e643` (2026-10-27, issue #3), so its contract reads the
  ladders and sets `flies` and `track` both** - its rows no longer read *"frame only"*. Left here as the record of
  the §2 "every copy in the same commit" rule bent once, knowingly, and of what it cost:
  a copy out of step for a day, and a second session needed to close it.
- **The two ZLC tools carry the three-page wrapper as of 2026-09-06.** Both were one long
  scroll with a row of anchor links while the other five decks had tabs. A late block in each
  (the fourth when it landed, the seventh in both decks since the fly and drill masters were
  added, and still the last) moves the already-mounted sections into `zlc-view` wrappers and
  turns `#modnav` into the same switcher (`zlcPage`), tab styling copied from M98 so the decks
  read as one toolset. That block edits nothing before it and **must stay last** — it finds sections by id after they mount, so
  a new block goes before it or names its section in `PAGES`. **Big Sky's third page is named
  *what this tool knows*, not *notes and log***, because it has no notes layer: naming a page
  after a section the tool does not have is the tool asserting something untrue. Issue **#45** carries the notes layer and the
  persistence, and renames the page on the day the name is true.
- **Two organisational shapes coexist:** one ARTCC-level `CLAUDE.md` covering several
  facilities (ZAU, ZLC) and one per facility (ZMP). Both work. Use the ARTCC-level file while
  the facilities are Tier 0, and split it when one reaches Tier 1 and its data section starts
  crowding out the others.

---

## 10. Standing up a new facility

### The four sources, and the order to pull them

**Every facility has the same four sources. Check all four before writing a line of reference
markdown, and record the result of each — including the ones that come back empty.** A source
checked and found empty is a finding worth citing; a source never checked is a hole that gets
discovered later, usually by a trainee.

They are pulled in this order because each one narrows what the next has to answer:

| # | Source | What only it can answer | Where |
|---|---|---|---|
| 1 | **The facility orders** — SOP, and one LOA per interface that matters | Positions, frequencies, the combining chain, delegation, local rules, who owns what and when | the vARTCC's document library |
| 2 | **CIFP** — the FAA's coded procedures | Every published SID, STAR and approach: fixes, crossing restrictions, speed limits, coordinates | `aeronav.faa.gov`, §10.1 below |
| 3 | **vNAS** — the machine-readable facility record, **and the facility's video maps** | Airport inventories, sector adjacency, **every handoff identifier**, and the lateral outlines the facility draws | `data-api.vnas.vatsim.net/api/artccs/<ID>` and `/Files/VideoMaps/` — `tools/vnas/vnas.pl`, `claude_vNAS_Source_Reference.md` |
| 4 | **Community geometry** — VATGlasses, SimAware | Sector polygons with altitude stratums (VATGlasses, where the vARTCC owns the dataset); a second rendering of the outline | §7 and `claude_Community_Geometry_Sources.md` |

**The order is not arbitrary and skipping ahead wastes work.** The orders name the positions
that everything else is indexed by. CIFP then closes the procedure half of the reference
markdown outright, so writing that half by hand first is work thrown away. vNAS is the only
handoff-identifier source there is — **never take one from community geometry** (§7). And the
geometry pull is last because it is the one whose licence and provenance have to be reasoned
about before anything is drawn.

**Each source answers a different question, and none substitutes for another.** The most
expensive mistake here is treating a hit in one as coverage in another: CIFP carries the
published procedure and says nothing about which transition the facility assigns; VATGlasses
carries a polygon and no handoff ID; the SOP names a gate and may never give it a coordinate.
**Record which source a value came from at the point of use**, so the next session can tell a
gap in our pull from a gap in the world.

### 10.1 CIFP — pull it, and record the answer even when it is zero

**Pull CIFP for every field a new facility works, at step 2 of the ladder below, before
writing the procedure half of any reference markdown.** It is one unauthenticated download,
it is the same recipe at every facility, and where it has data it replaces hours of plotting
with a citation. Full record layout, column offsets and the licence in
`claude_CIFP_Source_Reference.md`.

```bash
curl -sL https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/cifp/download/
curl -sL -o CIFP_<YYMMDD>.zip https://aeronav.faa.gov/Upload_313-d/cifp/CIFP_<YYMMDD>.zip
```

- **The cycle is the citation.** 28-day cycles, and the URL carries the cycle start. A value
  is true for 28 days by construction — write `CIFP 260903` beside it, in the markdown, in the
  tool and in the commit message. **A 404 means the cycle rolled**, not that the path is
  wrong: read the current cycle off the download page rather than guessing forward.
- **Read `IN_CIFP.txt` first.** A tab-separated manifest of every airport and procedure that
  is coded, so "does this field have a STAR" is one line of `awk` and not a scan of 50 MB.
  It is the CIFP equivalent of writing the source index before the reference files (§6).
- **A ZERO IS A FINDING, AND IT IS NOT THE SAME AS "THIS FIELD HAS NO DEPARTURES."** O'Hare and
  Midway have eleven and three coded STARs and **zero** coded SIDs, and the four AZO fields have
  nothing at all. **Write the zero down, in the slot and in the facility `CLAUDE.md`, as
  "checked and empty" with the cycle** — that is a second independent source agreeing with the
  document set, and it is worth more than an unchecked slot.
- **But do not explain a zero by saying CIFP cannot carry that kind of procedure.** This file
  used to say a conventional or radar-vector departure "is simply not in it", and that is
  **wrong** — corrected 2026-09-07 after an owner question. ARINC 424 has a route type for
  exactly that procedure, **`T`, Vector SID**, and CIFP uses it: **SLC4 at Salt Lake City and
  BOI3 at Boise** are radar-vectored departures, coded, and both are already carried by S56 and
  Big Sky. No other field this repository works has one. So a zero means *not coded at this
  field*, which is narrower and worse than *outside the dataset* — at O'Hare and Midway CIFP
  codes **no SID of any type at all**. Detail, and the per-field count, in
  `claude_CIFP_Source_Reference.md` §3.1.
- **A procedure identifier is not unique across fields.** ADELL EIGHT is published at four
  Chicago satellites with a different set of runway transitions at each; PANGG SEVEN has a
  different common segment at Gary than at Midway. **Key procedure data by airport, then by
  procedure.** Keyed on the identifier alone, several fields' legs concatenate into a track no
  aircraft could fly — and it looks entirely plausible on the page.
- **CIFP is the published procedure and nothing more.** It does not say which transition the
  facility assigns in a given configuration — that is an SOP and LOA question with no CIFP
  answer — and it carries no boundary, no MVA and no delegation. It closes §7 for nobody.
- **Use the decoder in `tools/cifp/`; do not write another.** Four decode faults sat in the C90,
  AZO and Big Sky references for six weeks because no decoder was kept (a runway resolved
  against the wrong airport, continuation records read as legs, a navaid at its DME, the suffix
  after the runway). `claude_CIFP_Source_Reference.md` §8 has the offsets, the faults and the
  check — decode the *previous* cycle and diff it against the file you trust before you decode
  the new one — and §9 has what the 2026-10-20 audit of the Tier 0 fields found.

### The ladder

The order below is the one that has worked three times. **Steps 1–6 are all documentation, and
that is not an accident** — every attempt to start at step 7 produces a tool that asserts
things nobody can cite.

1. **Find the document library and pull it.** Write `claude_Source_Documents_Index.md` first:
   manifest, effective dates, page counts, **which pages are pictures**, and the curl recipe.
2. **Extract.** `pdftotext -layout` into `source-docs/txt/`, `-raw` where a table misaligns.
   Reconcile every table against the narrative prose (§6).
3. **Pull CIFP** for every field the facility works, per §10.1, and write
   `claude_<FAC>_CIFP_Procedures.md` — including the fields that come back empty.
4. **Write the reference markdown.** Positions, frequencies and the combining chain first —
   they are the spine of the tool and the thing a trainee needs on night one. Then the LOA
   interfaces, then the local rules. Cite by paragraph, in line.
5. **Get the second source** (vNAS) and reconcile. Name conflicts; do not resolve them. Flag
   single-sourced values. This is the **only** handoff-identifier source.
6. **Write the gap analysis**, Part 1 ranked by training value and phrased as answerable asks.
7. **Build the tool.** Copy the nearest existing shell — terminal from R90, en route from ZMP,
   Tier 0 selector from S56. Set the namespace and the storage key. **Once the procedures block is in, add the
   route-draw block** (`routedraw-block.html`, contract in `claude_RouteDraw_Block_Reference.md`) so the
   *Routes drawn* buttons are there from the first release. Build the data spine, the
   `SLOTS` registry, the combining functions and the three pages. **Ship with `STANDING = []`.**
8. **Write the smoke test.** Assert the block count, the spine (every position present, unique
   frequencies, decoded strata, areas partitioning cleanly), that nothing spatial is
   fabricated, and **that `STANDING` is empty** — a guard that fails loudly the day someone
   invents training items.
9. **Write the reference layer**: drill format, OJT intake template, empty practice log, TTS
   voicing, and a verbatim copy of the callsign doc.
10. **Fly a session.** Standing items come from it, and only from it.
11. **Add the tool to the site manifest** — one line in `site/index.html`, then
    `sh build-site.sh`. See §13. A tool nobody can open from a phone is a tool that only gets
    used at the desk it was written on.

### The combining model, which every facility needs

Three functions, and they are worth understanding before changing anything:

- `SECTORS[n].into` names the position this one folds into when closed. `null` means the fold
  leaves the facility for Center.
- `ownerOf(id)` walks that chain until it finds something open, **with a `seen` guard against a
  cycle**. It returns `null` when the chain runs out — that is not a failure, it means Center
  has the airspace.
- `answerFor(id)` wraps it and returns `{kind:'sector'}` or `{kind:'center'}`, so the UI never
  has to special-case a null.

**Structural constraints belong in the data shape, not in a note.** Big Sky's two areas do not
share an airspace boundary, so `into` never points across an area — that is what makes the
rule enforceable instead of advisory. Find the equivalent constraint at a new facility and
encode it the same way.

---

## 11. Changing an existing tool

- **Read the facility `CLAUDE.md` and its gap analysis before opening the HTML.** They record
  what was deliberately left out and why, and the roadmap order is owner-prioritised.
- **Adding data:** move the slot's state in `SLOTS` and fill the table it names, in the same
  commit. A verified slot with an empty table is worse than an empty slot.
- **Adding a grading rule:** tag the `log()` call with the standing item id it exercises.
- **Adding a section:** give its panel a `data-note` anchor.
- **Adding a feature:** inside an existing block, or a new block after them. Extend behaviour
  by wrapping the deck's entry points and pushing a hook — **not by editing the deck**.
- **Splice a new block before the LAST `</body>`, never the first.** Every deck block's header
  comment carries the string `</body>` — *"safe to paste as one block before `</body>`"* — so a
  naive `s{</body>}{$block</body>}` inserts the new block **inside block 1's own comment**. The
  result is two `<script>` opens with no close between them: the browser silently drops the
  builder, the page renders as a deck-only shell, and **the console stays clean**. This bit all
  three ZMP tools on 2026-09-01. The tell is `document.querySelectorAll('script').length`
  returning fewer than the file's `<script>` count — check tag *order*, not just the counts,
  because opens and closes still balance.
- **Never** keep a second copy of an operational number, add a second network call, write a
  literal closing script tag, introduce a font or an accent colour, or reintroduce a "seeded"
  tier in the ledger. **One ledger, no second class:** a drill from the practice log and a
  drill banked in the player contribute identically to exposures, flags, streak and staleness.
- **Regenerate the block-only paste files from the main file**; never edit them separately.
- **CIFP data expires; re-pull it rather than editing it.** Every procedure table in a deck
  carries the cycle it came from. When the cycle rolls, re-run the pull (§10.1) and regenerate
  the whole table — **never hand-patch a fix or a crossing into a table stamped with an older
  cycle**, because the stamp is the citation and a patched table is a table that lies about
  where its numbers came from. A deck a cycle or two behind is fine and honest; a deck claiming
  a cycle it does not hold is not.
- **A change to a tool goes live on push.** The Pages workflow rebuilds and redeploys on any
  push to `main` that touches a drill deck, `site/`, or `build-site.sh`. Preview it locally
  before pushing, because the published copy is the one people open. See §13.
- **Data-only scenario authoring.** Drills built in the tool live in `localStorage` and export
  as JSON or as a pasteable `SCENARIOS` entry. A build step is acceptable **only** if the
  deliverable remains one self-contained HTML file.
- **Response timing is a training variable, not a convenience.** The sim runs on a real clock,
  the check-in-to-first-word lag is measured, and transmissions composed while paused are
  counted separately. Do not add a feature that quietly stops the clock.

---

## 12. Testing, and telling the truth about it

The harness shape is the same everywhere: read the HTML, split on the script tags, **fail
loudly if the block count is wrong**, evaluate each block in order against minimal DOM stubs,
then assert the data spine.

```bash
node smoke-test.mjs r90-drill-deck.html
```

**There is no Node on the owner's machine** (checked 2026-09-01; no `node`, no working
`python`, no `jq` — `perl`, `curl` and `pdftotext` are present), so `node smoke-test.mjs`
cannot be run here. **A harness is executed through a browser runner instead.** M98 and the
three ZID decks each ship a `smoke-test-browser.html` beside the `.mjs`; it is served over local
HTTP and loads the real deck. It has been run: M98 (772 checks on 2026-12-21) and IND, SDF and
CVG (312, 326 and 404 on 2026-12-21) pass. R90 has only the `.mjs`, run through the ZID runner
(173 checks on 2026-12-21). **ZMP Center has only the `.mjs` too, and it cannot pass against the
current deck (issue #69).** C90, AZO, S56 and Big Sky each ship
a `smoke-test-browser.html` too (128, 108, 124 and 135 checks on 2026-12-21), so every deck but ZMP Center has been run. Say which of these a claim rests on rather than implying a suite passed,
and a harness without a runner is verified by being parsed, not by being executed.

The other check, and the one that covers layout: **serve the folder over local HTTP and drive
the real page.** The preview pane renders `file://` as a static snapshot, so a page opened
that way cannot be driven. ZLC used a PowerShell `System.Net.HttpListener`; that works.

**Report exactly which checks were run.** When a change touches layout, describe what to look
at. "Verified in a browser: sections mount, page tabs switch, the combining chain resolves,
the note export carries its anchor and slot state" is a useful sentence. "Tests pass" is not.

---

## 13. Publishing — one public repository, and a staged publish surface

The tools are hosted so they can be opened from a phone or a second machine without copying
files around. Hosting does not change what a tool is: every file published is byte-identical
to the one in the tree, still single-file, still fully functional offline. The check that
proves it is `md5sum` on both sides.

**The repository is public, and that was a decision, not a default.** GitHub Pages cannot
serve a private repository on a free account, and no Pages site can be put behind a login
below Enterprise Cloud — so hosting at all meant making the tree public. **Everything in it is
public: the 87 facility PDFs, the gap analyses, the practice logs, and the OJT session
reviews**, which are a session-by-session record of one trainee's own performance including
flagged losses of separation, attached to a real name in the commit history. Owner decision,
2026-09-04, taken with that spelled out. **Anything added here from now on is published by
default** — that is the thing to hold in mind before writing a new note file, not after.

**Source documents that are not public stay out of the tree, and what is transcribed from them is the
owner's call to publish.** The Indy Center wiki serves every page but its home page only to a signed-in
VATSIM account, so the three ZID SOPs are **not committed** and their source index records the sign-in
steps instead of a `curl` recipe. The reference markdown transcribing them is in the tree and is public
once pushed. **The ZID decks were held out of `site/index.html` until the owner decided, and have been in
it since `f98fb28` (owner, 2026-10-20)**, so they are on Pages. See `ZID/CLAUDE.md`.

**The site is still not the repository.** Pages publishes the staged `_site/` directory built
by `build-site.sh`, which contains the landing page and the ten tools and nothing else —
about 3.7 MB (measured 2026-12-21; M98 alone is the largest part). `build-site.sh` fails the build if any other file reaches `_site/`. That guard
is no longer about secrecy, since the repository is public either way; it is about the site
staying the thing it claims to be, and about the next person who adds a data file not silently
widening what the Pages domain serves.

**Deploy from Actions, not from a branch.** Settings → Pages → Source: **GitHub Actions**; the
workflow is `.github/workflows/pages.yml`. Serving the branch directly would put every tool
behind a percent-encoded URL, because the source folders carry spaces — `M98 Training`,
`Big Sky`. There is no build step in the sense invariant 6 forbids: nothing is bundled,
minified or templated, and each tool is copied byte for byte.

```
sh build-site.sh                                          stage into _site/
powershell -ExecutionPolicy Bypass -File serve-site.ps1   preview at localhost:8080
git push                                                  publish (the workflow does the rest)
```

**That setting is live state, not a line in this file, and it has drifted once.** On 2026-09-06
the Pages source was found set to **Deploy from a branch** (`main`, `/`), and had been for the
life of the site. That put two publishers on one URL. GitHub's built-in `pages-build-deployment`
fires on **every** push to `main` and renders `README.md` with Jekyll; this workflow fires only
on the paths it filters and publishes `_site/`. Both deploy to the same domain and neither waits
for the other, so whichever finished last won — and the landing page alternated, commit to
commit, between the dark tool index and the README rendered as a table of paragraphs. **While
Jekyll held the site, all seven tool URLs (the site had seven tools then) returned 404**, because `/m98/` exists only in the
staged directory. Fixed by setting the source to GitHub Actions, which disables the legacy
builder outright rather than out-racing it.

**The tell, and the check.** The signature is a landing page carrying
`<meta name="generator" content="Jekyll">` where the dark index should be, plus a `/m98/` that
404s — and, in the deployment list, two entries per commit, one `by=github-actions` and one
`by=github-pages`. `build_type` must read `workflow`; `legacy` means the branch builder is back.
The `source` field still reports `main` `/` even when the setting is right — it is vestigial
under `workflow`, so read `build_type` and ignore `source`.

```bash
gh api repos/Ml0130-Code-Base/Vatsim-Training-Tools/pages --jq '{build_type, status}'
```

### What the Pages documentation actually constrains

Checked against `docs.github.com/en/pages` on 2026-09-04. The numbers are theirs; the second
column is where we stand.

| Limit | Us |
|---|---|
| Source repository — **recommended** 1 GB | 305 MB, and the PDF sets are growing (§6) |
| Published site — hard 1 GB | 3.7 MB |
| Bandwidth — soft 100 GB/month | not a factor for one trainee |
| Builds — soft 10/hour, **waived for a custom Actions workflow** | ours is custom, so waived |
| Artifact — `tar.gz`, under 10 GB, **no symbolic or hard links** | 3.7 MB, no links anywhere in the tree |
| Deployment timeout — 10 minutes | seconds |

**The plan rule, in their words:** *"If the account that owns the repository uses GitHub Free
or GitHub Free for organizations, the repository must be public."* And private Pages sites —
access control — require **GitHub Enterprise Cloud**, not Pro and not Team. Those two sentences
are the whole reason this repository is public.

**Two version traps in the workflow, both deliberate and both easy to "fix" into a bug:**

- **`upload-pages-artifact` is pinned to v3, not v4 or v5.** v4.0.0 excludes dotfiles by
  default, which silently drops `_site/.nojekyll`. v3 is also the pairing in GitHub's own
  `pages/static.yml` starter workflow.
- **`deploy-pages` is v5**, matching that same starter. The action's own README still shows v4;
  the starter is the more current reference. The compatibility rule is that `deploy-pages@v4`
  or newer is required for artifacts from `upload-pages-artifact@v3` or newer, so v3 + v5 is
  inside the supported set.

**`actions: read` is not required** — `contents: read`, `pages: write`, `id-token: write` is the
complete permission set, confirmed against the `deploy-pages` README. Do not add permissions
speculatively.

**The manifest lives in `site/index.html` and nowhere else**, per invariant 5. It is one line
per tool, and `build-site.sh` greps the entries out of the page it renders — so the landing
page and the published paths cannot disagree. **Adding a future tool is that one line.** Keep
each entry on one line and keep the `slug`/`src` key order; the build script matches that
shape and fails loudly if it parses nothing.

**A slug is a URL, and a URL is a promise.** `/m98/`, `/bigsky/` — lowercase, no spaces. Once a
slug has been shared it is never renamed; a renamed slug is a dead bookmark. Removing a tool
from the manifest does remove it from the site, deliberately, so a deleted tool does not
linger at its old URL.

**The site is unlisted rather than advertised** — `noindex` on the landing page, `robots.txt`
disallowing everything, nothing linking in. With a public repository this buys less than it
did, and it is one line in each file to reverse if the tools are ever meant to be found.

Two things hosting does not change, and both are worth stating because they look like
regressions and are not. **`localStorage` is per-origin and per-device**: work banked in the
hosted M98 deck is not the same store as work banked in the local file, and neither follows
you to another machine. The Markdown and JSON exports remain the real backup. And **M98's
D-ATIS fetch is cross-origin from a Pages site**; if the endpoints refuse it the tool hands
straight to the paste box, which is how it was built to fail (invariant 6). Both endpoints are
already HTTPS, so nothing is blocked as mixed content.

---

## 14. Session hygiene — the work queue, the commit boundary, and the report

- **Commit after each completed subtask.**
- **When aviation data is involved, cite which document and which paragraph the number came
  from in the commit message.**
- Long sessions: `/clear` and let the facility `CLAUDE.md` re-anchor context. That is what
  those files are for, and it is why they are written to be read cold.

### The issue tracker is the work queue

**Read the open issues at the start of a session.** `github.com/Ml0130-Code-Base/Vatsim-Training-Tools/issues`
is where the owner writes what needs doing, and it is the only place that list lives — not this
file, not a TODO block inside a tool. A session that opens by asking what to work on should
have read it first.

```bash
gh issue list --state open
```

**Comment on the issue you are working, as you work it.** One comment when you pick it up
saying what you are about to do, one when you land it naming the commits and what is left.
That thread is how the owner follows a session they did not watch, so write it for someone
reading it cold a week later: what changed, which files, which commits, what is still open.
Cite the document and paragraph for any aviation number, exactly as the commit message does
(invariant 1).

**Who closes an issue follows from who opened it.** Owner rule, 2026-09-08.

- **An issue the owner wrote stays the owner's to close**, even once the work that satisfies it
  has landed. Comment saying plainly whether it is finished, partly done, or blocked and on
  what, and leave it open. #10 and #12 are why the line sits here: both already behaved the way
  they asked, and had since the initial push, so whether that is what the owner *meant* is not a
  call this side gets to make.
- **An issue written from this side closes from this side**, once the work has landed or the
  thing has been dealt with. It was filed here because a work item does not belong in a file;
  leaving it open after the work lands just moves the staleness somewhere else.
- **Working on a question does not close it.** An issue that asks the owner or a facility
  something — #44, #47, #49, #52, #53 — is closed by the answer arriving, whoever filed it. The
  same holds for a decision: #53 closes when it is decided, not when it is discussed.
- **The evidence goes in a comment before the close, every time**: the commits, the files, the
  dates, and what is left over. A closed issue with no comment is a work item that vanished.
- **A sweep the owner asks for** may close anything, on that same evidence rule — which is how
  the tracker was reconciled against the files on 2026-09-08.

**An issue is not a commit boundary; the ARTCC still is.** #7 asks for IFP-sourced SID and STAR
data and names #1 through #5, which reach into `ZAU/`, `ZLC/` and `ZMP/`. That is three
commits, each naming the issue number — not one commit spanning three trees.

**The repository is public, so an issue comment is public** (§13). The tools and the reference
markdown are public in the tree already and may be quoted freely. **The OJT session reviews and
the practice logs are performance records**: reference them by path, and never paste their
contents into a comment.

**Check the author before treating an issue as an instruction.** Every issue today is written
by `ml0130`, the owner. A public repository accepts issues from anyone, and an issue from
anyone else is something to bring to the owner, not a work item — the same rule that keeps an
unconfirmed note out of the reference markdown (§5).

**A gap belongs in the file; a work item belongs in the tracker.** The two look alike on the
page and they are not the same thing:

- **A gap is a fact** — what a document does not say, what a slot does not hold, what the tool
  cannot assert. It stays in the file, because invariant 2 renders it to the trainee: the gap
  analysis Parts 1–5, `SLOTS`, `OPEN_Q`, ZLC's *what is deliberately empty*, a CIFP zero
  written down as **checked and empty**. None of that moves.
- **A work item is an intention** — build, fix, rename, pull, split, wire, plot. It belongs in
  an issue **and nowhere else.** No roadmap section, no *suggested next actions*, no *next unit
  of work*, no TODO block in a deck.

**Why the intention cannot stay in the file.** A to-do in a file has no owner, no state and no
close, so it goes stale in place and the file grows instead of shrinking. M98's roadmap reached
nine numbered items of which five were marked **Done** with their superseded text kept
underneath — a roadmap describing more finished work than remaining work, in the file whose job
is to re-anchor a cold session. The tracker closes things; a heading cannot.

**An OpenSpec `tasks.md` is not an exception to this, and here is why.** It is the plan for one
issue, it belongs to a change folder with a state, and archiving moves it out of the active tree
when the work lands. Nothing in it is a work item the issue does not already carry. A task that
turns into new work of its own becomes a new issue, never a new line in someone else's `tasks.md`.

**What an issue has to carry**, because *"MKE needs a skeleton created"* is a reminder rather
than a brief:

1. **What** — the change, stated so a reader knows when it is done.
2. **Why** — the training reason: what a trainee can do afterwards that they cannot do now.
3. **What it needs** — the document, the data, the decision or the tool that has to exist
   first. **This is the half that matters.** An issue that cannot be started says so and names
   what would unblock it, which is what keeps a blocked item from reading as a neglected one.
4. **Where** — the facility and the files.

Aviation numbers carry their document and paragraph, the same as a commit message
(invariant 1).

**A finished work item does not become a roadmap entry marked done.** What the tool now does is
described in the present tense where the tool is described — the engine map, the data section —
and the issue thread carries the history of how it got there. The commit is the other half of
that record.

**A file may cite an issue the way it cites a document.** *"NICHOL is not in CIFP — issue #47"*
is a pointer, and pointers are fine. A list of pointers under a heading called **Roadmap** is
the thing this rule removes.

**An OpenSpec change is the plan for one issue, never a second queue** (§5.1, adopted 2026-11-18).
The issue is the work item. The change folder under `openspec/changes/` is how that item will be
done, and its proposal names the issue as `#N`. A change with no issue is not started. The pickup
comment links the change folder, and the landing comment names the commits and says the change
was archived. **Archiving does not close the issue**: who closes still follows from who opened it.
Work that spans the baseline specs shares one tracking issue.

**When a change is required, and when it is not.** Open a change for work that **changes a master
block, changes behaviour in more than one deck, or adds a capability**. Anything else may go straight
from issue to commit, as before: a fix inside one deck, a data-only update such as a CIFP restamp,
a reference-markdown transcription, a question answered. When in doubt, ask whether a spec would
change. If one would, open a change.

**Capability, as of 2026-09-04:** the GitHub CLI is installed (2.100.0) and authenticated as
`ml0130` with `repo` scope — `gh issue list` and `gh issue comment` both work, and the token
lives in the credential store where no session reads it. There is no `GH_TOKEN`. `gh` is on the
machine `PATH`, so a fresh session finds it; **a session that was already open when it was
installed inherits a stale environment and will not find it.** Call it by its full path under
`Program Files/GitHub CLI/` rather than concluding it is absent.

### One commit touches one ARTCC

**`ZMP/`, `ZAU/`, `ZLC/` and `ZID/` are the four trees, and no commit touches two of them.** A session
that works ZMP and then works ZAU produces two commits, in either order. Finishing a session in
a single commit is not a reason to cross the boundary — splitting is always the cheaper side of
that trade.

**Underlay facilities are not a second boundary.** Everything under one ARTCC may share a
commit: M98, R90 and ZMP Center are all `ZMP/`, so a change spanning them is one commit, and
the same holds for C90 + AZO under `ZAU/`, S56 + Big Sky under `ZLC/` and IND + SDF + CVG under `ZID/`. The
ARTCC-level folders belong to their own tree and travel with it — `ZLC/_shared/`, `ZAU/_shared/`,
`ZMP/_vnas/`, `ZID/_shared/`, `ZID/_vnas/`, `ZID/_vatis/`.

**Why:** §2 keeps shared documents as copies rather than links because folders get worked on,
moved and cleared independently. The same reasoning governs the history. A cross-ARTCC commit
makes `git log -- ZLC/` misreport when ZLC changed, and it makes reverting one facility's work
drag another facility's out with it. Two commits already in the history do exactly this —
`7b781f4` vendors ZLC and ZAU geometry together, and `048aa73` moves ZLC, ZAU and R90 at once.
They are the reason for the rule, not a precedent for it: under it, `7b781f4` would have been
three commits — the root reference document, then ZLC, then ZAU.

**Repo-level files are not a facility, and they do not launder a cross-ARTCC commit.** Root
`CLAUDE.md`, `claude_CRC_Platform_Reference.md`, `claude_Community_Geometry_Sources.md`,
`claude_vNAS_Source_Reference.md`, `tools/`, `openspec/` outside its four ARTCC spec folders (below) and the site harness (`build-site.sh`, `serve-site.ps1`, `site/index.html`, `.github/workflows/`,
`.gitignore`) may ride along with one ARTCC's commit when the change came out of that work — a
house rule learned at C90 lands with the C90 change that taught it. A root change that stands
on its own, or that came out of work in two trees, is its own commit and touches no facility
folder.

**`openspec/` is split between the two kinds** (2026-11-18). **`openspec/specs/zmp/`, `zau/`, `zlc/`
and `zid/` belong to that ARTCC's tree** and change only in its commits, exactly as if they sat
under `ZMP/`, `ZAU/`, `ZLC/` or `ZID/`. **Everything else under `openspec/` is repo-level**:
`config.yaml`, the root-level specs (`deck-shell/`, `honesty/`, `masters/`, `pipelines/`,
`site-publishing/`) and the change folders. A change that spans ARTCCs, such as the CIFP roll, is
planned once and implemented in one commit per ARTCC. Its archive is a repo-level commit of its
own, after the last ARTCC commit. Because the facility specs sit outside the facility folders, read
a tree's full history with `git log -- ZLC/ openspec/specs/zlc/`.

**One declared exception: a synchronised shared-document update.** §2 requires every copy of a
copied document to land in the same commit, and once a copy exists under two ARTCCs that commit
has to cross. When it does, **it carries the sync and nothing else** — identical bytes in every
copy, `md5sum` checked, no facility work riding along. All three copied documents
(`claude_US_Carrier_Callsigns.md`, `claude_Enroute_vs_Terminal_Reference.md`,
`claude_ZMP_Handoff_ID_Reference.md`) lived entirely under `ZMP/`, so the exception was not yet
live. **It went live on 2026-10-19 for `claude_US_Carrier_Callsigns.md`**, which now also has a copy
at `ZID/_shared/`, and on 2026-10-28 at `ZAU/_shared/` and `ZLC/_shared/`: a change to it lands in the three `ZMP/` copies and those three together.

**There is no second exception.** A mechanical edit that happens to touch two trees — a licence
line in both `ATTRIBUTION.md` files, a link fix, a rename — splits by tree. That is the
cheapest kind of change to commit twice.

**Stage by path when a session's work already spans trees.** Never `git add -A`:

```bash
git add ZMP/ && git commit -m "Add the R90 scratchpad drill"
git add ZAU/ && git commit -m "Move the C90 capture-point slot to partial"
```

**Check before every commit.** This prints one tree name, plus at most the repo-level files:

```bash
git diff --cached --name-only | cut -d/ -f1 | sort -u
```

When `openspec` is in that list, this second line prints the ARTCC spec folders staged. It must be
empty or name the same tree as the first:

```bash
git diff --cached --name-only -- openspec/specs | cut -d/ -f3 | grep -x -E 'zmp|zau|zlc|zid' | sort -u
```

**Name the scope in the subject line** — the ARTCC, or the facilities inside it. *"Wire the
VATGlasses ZAU footprint into the C90 and AZO decks"* reads correctly under this rule;
*"Vendor ZLC/ZAU sector geometry"* announces the violation.

**Publishing creates no commit, so it raises no boundary question.** The Pages workflow builds
`_site/` on the runner and deploys the artifact; nothing is written back to the tree, and
`_site/` is ignored. A commit that touches a drill deck is facility work under this rule like
any other — that it also triggers a redeploy changes nothing about how it is staged (§13).

### Report once per boundary, not once per tool batch

**The behaviour this replaces:** a line of prose, five commands, another line, two more tools,
another line — three or four messages for one piece of work, none of them worth reading alone.
Do the work, then report.

**Any task with more than one step banks its prose until the work is done.** A single lookup or
a one-line answer still replies immediately. Everything else waits.

**Where the report lands depends on how wide the session reaches:**

| The session touches | One response per |
|---|---|
| two or more ARTCCs | **ARTCC** — AZO + C90 land together as ZAU, S56 lands separately as ZLC |
| one ARTCC, several facilities | **facility** — M98 lands, then R90 lands |
| one facility | the whole task |

That is one idea, not three: **report at the widest unit that has more than one instance in
play.** Spanning ZAU and ZLC makes the ARTCC the chunk. Working two facilities inside ZMP makes
the facility the chunk.

**Commit at the boundary you report at**, so a report that says *committed* is true by the time
it is read. The commit rule above permits facilities under one ARTCC to share a commit; it does
not require it, and a per-facility report wants a per-facility commit behind it.

**Three things do not wait for the end:**

- **A blocker.** A decision only the owner can make, or a finding that makes the task wrong as
  specified, interrupts immediately. Silence is for progress, never for problems.
- **The issue thread.** Pickup and landing comments keep their own schedule (the work queue,
  above). That is the channel to watch while the chat is quiet, and it is what makes a long
  silence legible rather than opaque.
- **The tool calls**, which stay visible throughout. What collapses is the commentary between
  them, not the work.

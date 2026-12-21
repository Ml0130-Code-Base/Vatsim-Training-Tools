# ZLC sector geometry reference — S56 and Big Sky

**The sector boundaries are no longer names without shapes.** This file records the lateral and
vertical structure of every S56 and Big Sky sector, decoded from the **VATGlasses ZLC dataset**
vendored at `source-vatglasses/` — a dataset **owned and maintained by ZLC vARTCC** (manager
Adam Earl, `shadeddude`), pinned at commit `c469b4299d7a4e39590e002b8c922880c5c92a91`
(2026-08-26) and pulled 2026-09-02.

Read `source-vatglasses/ATTRIBUTION.md` before using any of this: the data is **CC BY-NC-SA
4.0**, and a tool that draws these boundaries **must credit VATGlasses on the page**.

Companion files: `claude_ZLC_Positions_Reference.md` for positions and frequencies,
`../../claude_Community_Geometry_Sources.md` for how the source was verified and what it may
and may not be used for.

---

## How to read this

Each sector is **one lateral shape sliced vertically**. The upstream format specification
(wiki `Static-Data-Format.md`) is explicit: sub-sectors *"must be uniform blocks with
consistent lateral boundaries at all levels."* So a sector with nine blocks is not nine shapes
— it is a stack, and the same outline may recur at several altitude bands with different
runway gating.

- **Floor and ceiling are inclusive**, in hundreds of feet. `FL69` is 6,900 ft, `FL224` is
  22,400 ft. Absent floor is the surface; absent ceiling is unlimited.
- **`Required runway configuration`** is the gate: the block exists only while that
  configuration is active. This is where flow lives — see below.
- **Ownership chain** is *"ID of owning positions (in descending order of priority)"*, from
  `source-vatglasses/ownership/default.json`. It is the combining chain, as a ranked list
  rather than the single `into` pointer used in the tools.
- **Extent** is the bounding box of every vertex in every block, for sanity-checking only. It
  is not a boundary.

### Coordinate decode

Upstream stores each point as `["-ddmmss", "-dddmmss"]` — degrees, minutes, **seconds**, packed,
optionally signed. Decode as `sign x (dd + mm/60 + ss/3600)`.

**Verified, not assumed:** decoding the set and taking each approach sector's centroid puts it
on the right airport in six independent cases (KSLC, KBZN, KBOI, KGTF, KTWF, KHLN). A
decimal-minutes misreading would have thrown every one by tens of miles. Note the data is **not
normalised** — values such as `-1120560` (112 deg 05' 60") occur and are arithmetically correct
when read as `mm/60 + ss/3600`. Do not "fix" them.

### Flow is encoded in the runway gate

This is the part that closes a live gap. The four configurations referenced across the whole
ZLC dataset are:

| Gate | Flow | Appears in |
|---|---|---|
| `KSLC 34L/R, 35` | **S56 North Flow** | 36 blocks |
| `KSLC 16L/R, 17` | **S56 South Flow** | 46 blocks |
| `KBOI 10L/R` | **BOI East Flow** | 6 blocks |
| `KBOI 28L/R` | **BOI West Flow** | 6 blocks |

`ZLC/CLAUDE.md` lists configuration as deliberately empty — *"S56 procedures branch on North
Flow vs South Flow almost everywhere; the selector does not model flow yet."* **The geometry
carries the branch**: selecting a flow selects which blocks exist. Big Sky is the cleanest
illustration — `B1A` Alpine and `B1S` Sage hold the same two bands over the same total
airspace, and **swap shapes** between east and west flow (17/26 vertices one way, 30/45 the
other).

---

## Divergence from the AFV inheritance tree — recorded, not resolved

`claude_ZLC_Positions_Reference.md` states, from the AFV tree in
`ZLC_Position_And_Frequency_Info.pdf`, that Bozeman *"folds upward to `SLC_08_CTR` →
`SLC_06_CTR` (Center Area A)"*.

**VATGlasses `default.json` gives `B1Z → 06 → 14 → 04 → 44` — it goes straight to 06 and never
passes through 08**, although sector 08 exists in its position list. The two agree that Bozeman
folds into Center Area A and never into Boise; they disagree on whether 08 is a step in the
chain.

Per root `CLAUDE.md` §6 this is **named, not resolved.** The AFV tree is documentary and
outranks community data; the divergence is an owner question. **Boise agrees on both sides** —
ours says BOI folds to sector 30, and VATGlasses gives `B1A → B1S → 30 → …`.

---

## The structural constraint still holds

`ZLC/CLAUDE.md`: Big Sky's two areas **do not share an airspace boundary**, so `into` must
never point across an area. The geometry confirms it — the BOI extent is 42.97–44.22 N /
115.30–117.13 W and the BZN extent is 45.12–46.27 N / 110.00–112.10 W, **more than fifty miles
apart with no shared edge**, and the two ownership chains diverge immediately (`30` for Boise,
`06` for Bozeman). Keep encoding that constraint in the data shape rather than in a note.

---

# S56 — Salt Lake City Approach

Nine sectors. Frequencies cross-checked against `claude_ZLC_Positions_Reference.md`; all nine
match the facility SOP.

### `S5A` — S56 - Alpine

- **Group (area)** `APP` · **Frequency** 118.850 · **Logon** SLC_APP
- **Ownership chain** `S5A → S5J → S5K → 32 → 11 → 04 → 44`
- **Extent** 39.878–40.468 N, 111.505–112.293 W · 2 blocks, 84 vertices

| Block | Floor | Ceiling | Required runway configuration | Vertices |
|---|---|---|---|---|
| 1 | FL70 | FL84 | KSLC 34L/R, 35 | 14 |
| 2 | surface | FL69 | KSLC 34L/R, 35 | 70 |

### `S5B` — S56 - Bear

- **Group (area)** `APP` · **Frequency** 124.900 · **Logon** SLC_APP
- **Ownership chain** `S5B → S5K → 32 → 11 → 04 → 44`
- **Extent** 40.808–41.632 N, 111.876–112.539 W · 6 blocks, 147 vertices

| Block | Floor | Ceiling | Required runway configuration | Vertices |
|---|---|---|---|---|
| 1 | FL105 | FL224 | KSLC 34L/R, 35 | 53 |
| 2 | FL95 | FL154 | KSLC 34L/R, 35 | 6 |
| 3 | FL95 | FL224 | KSLC 16L/R, 17 | 48 |
| 4 | FL95 | FL124 | KSLC 16L/R, 17 | 17 |
| 5 | FL95 | FL224 | KSLC 16L/R, 17 | 16 |
| 6 | FL95 | FL124 | KSLC 16L/R, 17 | 7 |

### `S5F` — S56 - Final

- **Group (area)** `APP` · **Frequency** 125.700 · **Logon** SLC_APP
- **Ownership chain** `S5F → S5J → S5B → S5K → 32 → 11 → 04 → 44`
- **Extent** 40.458–41.125 N, 111.874–112.188 W · 9 blocks, 82 vertices

| Block | Floor | Ceiling | Required runway configuration | Vertices |
|---|---|---|---|---|
| 1 | FL85 | FL114 | KSLC 34L/R, 35 | 8 |
| 2 | surface | FL84 | KSLC 34L/R, 35 | 15 |
| 3 | FL75 | FL104 | KSLC 16L/R, 17 | 5 |
| 4 | FL75 | FL104 | KSLC 16L/R, 17 | 7 |
| 5 | surface | FL84 | KSLC 16L/R, 17 | 14 |
| 6 | FL85 | FL104 | KSLC 16L/R, 17 | 13 |
| 7 | surface | FL84 | KSLC 16L/R, 17 | 8 |
| 8 | FL85 | FL104 | KSLC 16L/R, 17 | 5 |
| 9 | FL75 | FL114 | KSLC 16L/R, 17 | 7 |

### `S5G` — S56 - Gunnison

- **Group (area)** `APP` · **Frequency** 126.250 · **Logon** SLC_APP
- **Ownership chain** `S5G → S5K → 32 → 11 → 04 → 44`
- **Extent** 40.771–41.410 N, 112.032–112.737 W · 10 blocks, 68 vertices

| Block | Floor | Ceiling | Required runway configuration | Vertices |
|---|---|---|---|---|
| 1 | FL155 | FL224 | KSLC 34L/R, 35 | 6 |
| 2 | surface | FL224 | KSLC 34L/R, 35 | 8 |
| 3 | surface | FL144 | KSLC 34L/R, 35 | 5 |
| 4 | FL115 | FL224 | KSLC 34L/R, 35 | 8 |
| 5 | FL145 | FL224 | KSLC 34L/R, 35 | 11 |
| 6 | FL105 | FL224 | KSLC 16L/R, 17 | 8 |
| 7 | FL95 | FL224 | KSLC 16L/R, 17 | 8 |
| 8 | surface | FL224 | KSLC 16L/R, 17 | 5 |
| 9 | surface | FL144 | KSLC 16L/R, 17 | 5 |
| 10 | FL95 | FL144 | KSLC 16L/R, 17 | 4 |

### `S5H` — S56 - Hart

- **Group (area)** `APP` · **Frequency** 121.100 · **Logon** SLC_APP
- **Ownership chain** `S5H → S5B → S5K → 32 → 11 → 04 → 44`
- **Extent** 40.805–41.632 N, 111.874–112.737 W · 11 blocks, 163 vertices

| Block | Floor | Ceiling | Required runway configuration | Vertices |
|---|---|---|---|---|
| 1 | surface | FL114 | KSLC 34L/R, 35 | 8 |
| 2 | surface | FL144 | KSLC 34L/R, 35 | 9 |
| 3 | surface | FL104 | KSLC 34L/R, 35 | 43 |
| 4 | surface | FL84 | KSLC 34L/R, 35 | 7 |
| 5 | surface | FL64 | KSLC 34L/R, 35 | 11 |
| 6 | surface | FL64 | KSLC 34L/R, 35 | 8 |
| 7 | surface | FL94 | KSLC 16L/R, 17 | 48 |
| 8 | surface | FL104 | KSLC 16L/R, 17 | 8 |
| 9 | surface | FL94 | KSLC 16L/R, 17 | 5 |
| 10 | surface | FL74 | KSLC 16L/R, 17 | 9 |
| 11 | surface | FL74 | KSLC 16L/R, 17 | 7 |

### `S5J` — S56 - Jordan

- **Group (area)** `APP` · **Frequency** 128.600 · **Logon** SLC_APP
- **Ownership chain** `S5J → S5S → S5K → 32 → 11 → 04 → 44`
- **Extent** 39.878–40.796 N, 111.505–112.293 W · 12 blocks, 162 vertices

| Block | Floor | Ceiling | Required runway configuration | Vertices |
|---|---|---|---|---|
| 1 | FL135 | FL224 | KSLC 34L/R, 35 | 5 |
| 2 | FL85 | FL224 | KSLC 34L/R, 35 | 14 |
| 3 | FL85 | FL224 | KSLC 34L/R, 35 | 5 |
| 4 | FL70 | FL224 | KSLC 16L/R, 17 | 13 |
| 5 | surface | FL69 | KSLC 16L/R, 17 | 48 |
| 6 | surface | FL224 | KSLC 16L/R, 17 | 5 |
| 7 | surface | FL84 | KSLC 16L/R, 17 | 9 |
| 8 | FL85 | FL224 | KSLC 16L/R, 17 | 7 |
| 9 | surface | FL224 | KSLC 16L/R, 17 | 7 |
| 10 | FL85 | FL224 | KSLC 16L/R, 17 | 12 |
| 11 | FL70 | FL84 | KSLC 16L/R, 17 | 9 |
| 12 | surface | FL69 | KSLC 16L/R, 17 | 28 |

### `S5K` — S56 - Lake

- **Group (area)** `APP` · **Frequency** 135.500 · **Logon** SLC_APP
- **Ownership chain** `S5K → 32 → 11 → 04 → 44`
- **Extent** 40.669–41.385 N, 111.517–112.375 W · 17 blocks, 164 vertices

| Block | Floor | Ceiling | Required runway configuration | Vertices |
|---|---|---|---|---|
| 1 | FL85 | FL224 | KSLC 34L/R, 35 | 12 |
| 2 | surface | FL84 | KSLC 34L/R, 35 | 17 |
| 3 | FL85 | FL224 | KSLC 34L/R, 35 | 8 |
| 4 | FL65 | FL224 | KSLC 34L/R, 35 | 11 |
| 5 | FL65 | FL224 | KSLC 34L/R, 35 | 8 |
| 6 | FL65 | FL94 | KSLC 34L/R, 35 | 5 |
| 7 | FL85 | FL94 | KSLC 34L/R, 35 | 9 |
| 8 | surface | FL84 | KSLC 34L/R, 35 | 12 |
| 9 | surface | FL84 | KSLC 16L/R, 17 | 11 |
| 10 | FL85 | FL224 | KSLC 16L/R, 17 | 7 |
| 11 | surface | FL224 | KSLC 16L/R, 17 | 5 |
| 12 | FL115 | FL224 | KSLC 16L/R, 17 | 9 |
| 13 | FL105 | FL224 | KSLC 16L/R, 17 | 15 |
| 14 | FL125 | FL224 | KSLC 16L/R, 17 | 5 |
| 15 | surface | FL224 | KSLC 16L/R, 17 | 5 |
| 16 | FL95 | FL224 | KSLC 16L/R, 17 | 6 |
| 17 | FL125 | FL224 | KSLC 16L/R, 17 | 19 |

### `S5S` — S56 - Stockton

- **Group (area)** `APP` · **Frequency** 128.100 · **Logon** SLC_APP
- **Ownership chain** `S5S → S5B → S5K → 32 → 11 → 04 → 44`
- **Extent** 40.081–40.850 N, 111.893–112.652 W · 7 blocks, 72 vertices

| Block | Floor | Ceiling | Required runway configuration | Vertices |
|---|---|---|---|---|
| 1 | FL115 | FL224 | KSLC 34L/R, 35 | 8 |
| 2 | surface | FL144 | KSLC 34L/R, 35 | 7 |
| 3 | surface | FL224 | KSLC 34L/R, 35 | 12 |
| 4 | FL105 | FL124 | KSLC 16L/R, 17 | 5 |
| 5 | surface | FL84 | KSLC 16L/R, 17 | 18 |
| 6 | FL85 | FL224 | KSLC 16L/R, 17 | 15 |
| 7 | surface | FL144 | KSLC 16L/R, 17 | 7 |

### `S5V` — S56 - Valley

- **Group (area)** `APP` · **Frequency** 120.900 · **Logon** SLC_APP
- **Ownership chain** `S5V → S5F → S5J → S5K → 32 → 11 → 04 → 44`
- **Extent** 40.354–40.681 N, 111.517–111.939 W · 1 blocks, 8 vertices

| Block | Floor | Ceiling | Required runway configuration | Vertices |
|---|---|---|---|---|
| 1 | surface | FL84 | KSLC 34L/R, 35 | 8 |

---

# Big Sky Approach

Two areas that do not share a boundary, plus the Bozeman tower shape the dataset also carries.
Frequencies here confirm all three corrections recorded in `claude_ZLC_Positions_Reference.md`.

### `B1A` — Big Sky - Alpine

- **Group (area)** `APP` · **Frequency** 126.900 · **Logon** BOI_APP
- **Ownership chain** `B1A → B1S → 30 → 31 → 41 → 40 → 43 → 44`
- **Extent** 42.972–44.216 N, 115.297–117.130 W · 4 blocks, 118 vertices

| Block | Floor | Ceiling | Required runway configuration | Vertices |
|---|---|---|---|---|
| 1 | FL70 | FL164 | KBOI 10L/R | 17 |
| 2 | surface | FL69 | KBOI 10L/R | 26 |
| 3 | surface | FL69 | KBOI 28L/R | 45 |
| 4 | FL70 | FL164 | KBOI 28L/R | 30 |

### `B1L` — Bozeman

- **Group (area)** `TWR` · **Frequency** 118.200 · **Logon** BZN_TWR
- **Ownership chain** `B1L → B1Z → 06 → 14 → 04 → 44`
- **Extent** 45.669–45.859 N, 111.025–111.267 W · 1 blocks, 22 vertices

| Block | Floor | Ceiling | Required runway configuration | Vertices |
|---|---|---|---|---|
| 1 | surface | FL74 | *any* | 22 |

### `B1S` — Big Sky - Sage

- **Group (area)** `APP` · **Frequency** 119.600 · **Logon** BOI_APP
- **Ownership chain** `B1S → B1A → 31 → 30 → 41 → 40 → 43 → 44`
- **Extent** 42.972–44.216 N, 115.297–117.130 W · 4 blocks, 118 vertices

| Block | Floor | Ceiling | Required runway configuration | Vertices |
|---|---|---|---|---|
| 1 | FL70 | FL164 | KBOI 10L/R | 30 |
| 2 | surface | FL69 | KBOI 10L/R | 45 |
| 3 | FL70 | FL164 | KBOI 28L/R | 17 |
| 4 | surface | FL69 | KBOI 28L/R | 26 |

### `B1Z` — Big Sky - Bozeman

- **Group (area)** `APP` · **Frequency** 118.975 · **Logon** BZN_APP
- **Ownership chain** `B1Z → 06 → 14 → 04 → 44`
- **Extent** 45.117–46.269 N, 110.000–112.104 W · 2 blocks, 87 vertices

| Block | Floor | Ceiling | Required runway configuration | Vertices |
|---|---|---|---|---|
| 1 | FL75 | FL164 | *any* | 32 |
| 2 | surface | FL74 | *any* | 55 |

---

## What this still does not give

Moving a `SLOTS` state on the strength of this file means filling the table it names in the
same commit (root `CLAUDE.md` §11). These are **not** filled by it:

- **The gates.** Antelope, Keyhole, Jepson, Avon, Bird and the Ellis Corridor are still names
  without shapes. VATGlasses draws sectors, not gates.
- **The P2/P3/P4 areas and the Heber Shelf line.** Not present by name. vNAS draws a line titled
  Heber Shelf, and it runs about 0.25 NM off a VATGlasses block edge: see the last section.
- **MVAs.** Not present in any of the three community sources.
- **Routes and fixes.** KOURT, SPUUD, SADYL, JIMMI, KYANN, BEWTE, TOILS, BGSKY, BOBKT, MEADO,
  HIA, UDUZU, IRRON, NICHOL, HLMET, STACO remain named but unlocated.
- **Any handoff ID**, and this one is a live blocker rather than a footnote. The dataset carries
  none — its positions have only `callsign`, `colours`, `frequency`, `pre`, `type`, and the
  keys `S5A`/`B1Z` are display handles (`../../claude_Community_Geometry_Sources.md` §6).
  **STARS-side IDs come from vNAS, always** — and **the ZLC vNAS record has been held since 2026-10-22** (`ZLC/_vnas/ZLC_vnas.json`; the IDs, TCPs and Field E formats are tabulated in `../_vnas/claude_ZLC_vNAS_Reference.md`). Nothing in this file may be pressed into the handoff-ID role.

  The pull (done 2026-10-22; `perl tools/vnas/vnas.pl artcc ZLC ZLC/_vnas/ZLC_vnas.json` does the same):

  ```bash
  curl -sL "https://data-api.vnas.vatsim.net/api/artccs/ZLC" -o ZLC_vnas.json
  ```

  **Endpoint verified 2026-09-02, pulled 2026-10-22** — HTTP 200, 345 KB, and the payload does carry `starsId`
  (`BBB`, `FFF`, `GGG`, `HHH`, `LLL`, `MMM`, `NNN`, `QQQ`, `UUU`, `VVV`, `ZZZ`) and
  `singleCharacterStarsId`. **This gap is closed at the source and open in the decks**: they do not carry the IDs yet.

  What to read out of it: each position's `starsConfiguration` (TCP), and the ARTCC's
  `neighboringStarsConfigurations` entries — `starsId`, `twoCharacterStarsId`,
  `singleCharacterStarsId` and `fieldEFormat`, which together decide how a Center sector
  addresses a handoff to S56 or Big Sky. `claude_ZMP_Handoff_ID_Reference.md` §1.3 documents
  the five Field E formats.

Recovering the gates and the shelf lines still means carving the chart images out of the PDFs
and measuring them, the way `claude_M98_DDA_Geometry.md` was produced.

---

## The facility outline the scope draws, and the 2026-10-28 recheck

**Why this section exists.** Neither ZLC deck drew a boundary on the *Start positions* scope or the *Fly it* scope until 2026-10-28: both decks carried the sector extents as bounding boxes and the altitude blocks as vertex *counts*, and neither handed the player an `outline`. They do now, and this is where it came from.

**Both sources were pulled again on 2026-10-28 and nothing upstream had moved.**

| Source | Result |
|---|---|
| VATGlasses `data/zlc` (`airspace.json`, `positions.json`, `ownership/default.json`) | **Byte-identical** to the vendored copies (`md5sum`). The last upstream commit that touches `data/zlc` is 2026-07-12, before the pinned commit `c469b42` (2026-08-26). |
| SimAware `Boundaries/S56`, `BOI`, `BZN` | Same repository head as the 2026-09-02 pull, `cf9feb3` (2025-03-30). |

**What is drawn.** The outer edge of the **union of every VATGlasses sector block** of the facility, because the dataset carries no single facility ring. Traced on a 0.09 NM grid and simplified to 0.12 NM, so it is good to about **0.2 NM of the dataset**, and no better than the dataset. S56 is 32 vertices, Boise 42, Bozeman 30. They are carried in each deck as `ZLC.FOOTPRINT`. **Second tier, as ever**: a facility document outranks it and a boundary the owner or the facility supplies supersedes it.

**How it compares with SimAware** (vertex to nearest edge, both ways):

| Facility | Agreement | Where it differs |
|---|---|---|
| Bozeman | **0.07 NM** at the worst vertex: the same polygon | nowhere |
| S56 | about 0.7 NM mean | four vertices up to about **7 NM** on the south and east edge (40.174 N 112.200 W, 40.354 N 111.624 W, 40.468 N 111.625 W) and one union vertex 6 NM from SimAware (40.079 N 112.291 W) |
| Boise | the union lies **inside** SimAware to 0.06 NM | SimAware reaches up to about **10 NM** further south-east, to 43.035 N 115.632 W, a lobe towards Mountain Home. VATGlasses assigns that country to the Mountain Home sectors, which are a separate facility with their own radio names |

**Named, not resolved.** Neither difference is settled by a document in the set. The scope draws the VATGlasses union because ZLC vARTCC owns that dataset and it is what the deck's own sector extents were decoded from; the SimAware polygon is not drawn.

**What this does not give.** Sector shapes. The scope draws the facility's outer edge only; the nine S56 sectors and the three Big Sky sectors are not drawn on it.

---

## The vNAS video maps read against this file, 2026-12-21

**Why this section exists.** The owner made vNAS the primary geometry source on 2026-10-22
(root `CLAUDE.md` §7, `../../claude_vNAS_Source_Reference.md`), and at R90 a vNAS map crossed the
SimAware polygon corner to corner (#29). These are the ZLC maps whose titles say split, boundary,
shelf or sector altitudes, each read and measured against the VATGlasses blocks above. **No deck
was changed**: whether a deck's geometry moves onto vNAS is the owner's call.

**Source.** Each map is cited by its id and its `lastUpdatedAt` from the ZLC record pulled live on
2026-12-21 (`perl tools/vnas/vnas.pl artcc ZLC`, record `lastUpdatedAt` 2026-12-17). The files were
read from the owner's CRC cache, `%LOCALAPPDATA%\CRC\VideoMaps\ZLC\<id>.geojson`; two of them
(`01J6A5XBAFYCGHS40FRQX717DZ`, `01HY67QFHN3CMHS9NXE86FDYKC`) were also fetched from the public
endpoint and are byte-identical (`md5sum`). **The committed snapshot `../_vnas/ZLC_vnas.json`
(2026-10-22) is stale**: the live record has 436 maps against 426, three airspace configurations
against none, and changed TCP and position names. The map ids and dates below are the same in both.

**Method.** Every map line is sampled every 0.25 NM and measured to the nearest edge of any
VATGlasses block of the facility, keeping only the blocks gated on the flow under test. The reverse
measure (how much of the VATGlasses edge length a map draws) is quoted where it matters. Distances
are on a local flat projection, good to a few hundredths of a mile at this scale. Text in these maps
is drawn as short line strokes, not stored as text; labels were read by rendering each map over the
blocks and looking at it, and their positions are the centres of the stroke clusters. **A map title is
the facility's label, and a label is the facility's drawing**, not a stated limit (`../../claude_vNAS_Source_Reference.md` §4).

### The result in one table

| Map (id) | Dated | What it draws | Against VATGlasses |
|---|---|---|---|
| `ERAM_FILTER 18_S56 N Split` (`01J6A5XBAMK9M1TD364AKW5W0D`) | 2025-11-07 | 15 lines across S56 | **Agrees.** Every sample within 0.31 NM of a North-flow block edge, mean 0.03 NM. Against South-flow edges, 42% |
| `ERAM_FILTER 08_S56 S Split` (`01J6A5XBAFYCGHS40FRQX717DZ`) | 2025-11-07 | 36 lines across S56 | **Agrees except in the south.** 88% within 0.5 NM of a South-flow edge, mean 0.26 NM; one line across the south up to 4.4 NM off. Against North-flow edges, 22% |
| `S56 302 Alpine Boundary South Flow` (`01HY67QFHXFN5XRVWRDKMZRJBQ`) | 2025-11-07 | Alpine's boundary with its neighbours | **Same lines, other flow.** Every line within 0.5 NM of an Alpine (`S5A`) edge, and VATGlasses gates Alpine on **North** flow |
| `S56 303 Alpine Boundary North Flow` (`01HY67QFHX1QKKNS66ZVY0WXES`) | 2025-11-07 | Two dashed lines inside Alpine | **Not in VATGlasses.** 3 to 6.6 NM from any block edge |
| `S56 148 Heber Shelf` (`01HY67QFHN3CMHS9NXE86FDYKC`) | 2024-05-19 | One north-south dashed line | **A block edge, unnamed.** About 0.25 NM west of it all the way (mean 0.24, worst 0.48 NM) |
| `S56 104 ZLC Split Map` (`01HY67QFHDJPF71337GJQ6J0VB`) | 2024-05-19 | Lines through and around S56 | **Partly.** 50 to 61% within 0.5 NM; lines through the middle and a southern edge that are not block edges |
| `ERAM_FILTER 04_APPROACH_CONTROL_BOUNDARIES` (`01J6A5XBAEAFTZ26MAHGQXEZ5H`) | 2026-05-18 | Every ZLC approach control's outline | **Holds all three facility outlines**, worst 0.60 NM (S56), 0.09 NM (Boise), 0.07 NM (Bozeman). It also draws the Mountain Home lobe |
| `ERAM_FILTER 06_BOI10 Split` (`01J6A5XBAFY4WS4ZC23S1B8DQ2`) | 2024-08-27 | Wedges in the west half of Boise | **Different model.** 12% within 0.5 NM; see Boise below |
| `ERAM_FILTER 16_BOI28 Split` (`01J6A5XBAK296JNB1MTZ7HYEGY`) | 2024-08-27 | Wedges in the east half of Boise | **Different model.** 9% within 0.5 NM |
| `BOI_011S - East Flow Sector Altitudes` (`01HY67ZVB7WQGK2ZB236BR105K`) | 2024-05-18 | 13 labels, no lines | **Disagrees on strata**, see Boise |
| `BOI_012S - West Flow Sector Altitudes` (`01HY67ZVB7A16P4TT24K7JXR0Q`) | 2024-05-18 | 15 labels, no lines | **Disagrees on strata and in two places laterally** |
| `BOI_120S - East Flow Altitudes (New)` (`01HY67ZVBFH0GZNYAQSX249KRB`) | 2024-05-18 | 12 labels, no lines | As 011S, one wedge relabelled |
| `BOI_005S - MOUNTAIN HOME SHELF` (`01HY67ZVB5SD13WH53DYZE21QH`) | 2024-05-18 | One line, Boise's south-east edge and on | Its Boise part is the VATGlasses edge |
| `STARS-BZN_BNDRY__Bozeman Airspace` (`01GPSMTAG0APGS59843Q8B46RP`) | 2026-01-13 | The Bozeman outline, and lines in the east | **Outline agrees**, worst 0.66 NM; the eastern lines are not in VATGlasses |
| `BZN - BZN APCH AIRSPACE` (`01HY67ZVBE7M714X2FVSQAYAYQ`) | 2026-01-13 | The outline, fixes, navaids, neighbouring boundaries | **Outline agrees**, worst 0.56 NM |

**The reading that matters.** At S56 and Bozeman the vNAS lines **are** the VATGlasses edges, to a
fraction of a mile, so they are one source seen twice rather than two confirmations, as with the
outlines in `../../claude_vNAS_Source_Reference.md` §5. **At Boise they are not.** The vNAS maps
describe a sectorisation that VATGlasses does not carry, with Sage stacked over Alpine in several
wedges; the disagreement is named below and not resolved. Nothing here is a facility document, and
the BOI order (`Big Sky/BOI/claude_BOI_Reference.md`) was not read against it in this pass.

### S56

- **The two ERAM split maps confirm the flow gate.** `18_S56 N Split` lies on the North-flow
  (`KSLC 34L/R, 35`) edges and not on the South-flow ones; `08_S56 S Split` the reverse. That is an
  independent confirmation that VATGlasses' runway gate is the flow, and of the shapes. Each map
  draws a subset: about 216 NM of the 762 NM of distinct North-flow edge, and 233 of 896 South. The
  rest is the low-altitude detail of the blocks, which these Center display maps do not draw.
- **One South Flow line disagrees.** `08_S56 S Split` runs a line 40.055 N 111.607 W - 40.133 N
  111.783 W - 40.241 N 111.933 W - 40.018 N 112.173 W, about 36 NM, up to **4.4 NM** from any
  South-flow edge (3.8 NM on its eastern leg). No South-flow block has an edge there.
- **Alpine's flow.** `S56 302`, titled *South Flow*, draws Alpine's boundary with its neighbours: every line
  within 0.5 NM of an `S5A` edge, apart from a small symbol at Provo (40.226 N 111.724 W). It draws
  about half the upper block's perimeter; the facility's outer edge and the Provo tower cut-out are
  not in it. Both `S5A` blocks
  are gated **North** flow, and VATGlasses has no South-flow Alpine at all (`../S56/claude_S56_Reference.md`
  item 7 already reads that as a dataset gap). `S56 303`, titled *North Flow*, draws a dashed line
  along about 40.277 N from 112.091 W to 111.872 W and another along 111.872 to 111.893 W from
  40.28 N to 40.46 N, which meets Alpine's northern edge. Neither is a block edge in either flow.
  **Named, not resolved**: one reading is that the VATGlasses gate belongs on South flow and the
  North-flow Alpine is smaller; another is that the two vNAS titles are swapped. SOP 3-9 is the place
  to settle it.
- **The Heber Shelf line has a position.** `S56 148 Heber Shelf` is a dashed line from 40.469 N
  111.627 W to 41.178 N 111.639 W. It runs about **0.25 NM west of, and parallel to,** an edge
  of Lake's South-flow blocks 9 to 11 (41.200 N 111.633 W to 40.703 N 111.627 W) and of Jordan's
  North-flow blocks 1 and 3 (40.703 to 40.468 N). VATGlasses carries the line, unnamed, as a block
  edge. The SOP's crossing restriction at the Heber Shelf (`../S56/claude_S56_Reference.md`) is in
  the reference; **which side is which and what altitude applies is not in the map**.
- **`S56 104 ZLC Split Map`** is older (2024-05-19) and mixed. It draws the north and west of the S56
  outline on the VATGlasses edge, a north-south line along about 112.0 W that leaves the facility to
  the north, lines radiating north-east and south-west from near 40.75 N 112.0 W, and a southern
  edge that does not follow the facility's: 63% of the VATGlasses outline lies on it, and at the
  south-east corner (40.149 N 111.512 W) the nearest line is **11.9 NM** away. The title suggests
  Center's lines over S56, not S56's own split; it is not used here.
- **The outline.** `04_APPROACH_CONTROL_BOUNDARIES` holds the S56 outline the deck draws
  (`ZLC.FOOTPRINT`, the union of the blocks): 98% of it within 0.5 NM, mean 0.06, worst 0.60 NM. It
  also carries lines in the south not on any block edge, up to 4.7 NM off (40.127 N 112.028 W to
  39.949 N 112.042 W, and 40.145 N 112.367 W - 40.225 N 112.248 W - 40.157 N 112.111 W), near where
  SimAware's ring parts from the VATGlasses union (the section above). Whose line each is, the map
  does not say.

### Boise

**What vNAS draws.** The two ERAM split maps cut one half of the area into wedges, and the altitude
maps carry the labels that go in them, drawn as text strokes with no lines of their own. Each label
is a sector letter, **A** for Alpine and **G** for Sage (`BOI_A_APP`, `BOI_G_APP`), over a ceiling and
a floor in hundreds of feet: *A 140 / SFC* reads as Alpine, surface to 14,000. Where one wedge holds
two labels, Sage sits over Alpine.

**What VATGlasses draws.** Alpine and Sage as two lateral halves, split by a line from the north edge
(44.216 N 116.229 W) to the field and another from the field to the south-west edge (about 43.29 N
117.07 W), the halves swapping between flows. Each sector has two strata, surface to 6,900 and 7,000
to 16,400, with slightly different shapes; **no wedge has Sage stacked over Alpine.**

**East flow** (`06_BOI10 Split` and `BOI_011S`; `BOI_120S` where it differs). The split lines lie in
the north-west, which VATGlasses gives to Alpine at every altitude. The labels, and what VATGlasses
gives at the same point:

| Where (vNAS split lines) | Label, 011S | Position | VATGlasses at that point |
|---|---|---|---|
| North wedge, between the line down 116.15 W to 43.781 N and the line back to 44.161 N 116.579 W | A 160 / SFC | 44.158 N 116.307 W | Alpine, both strata |
| Between that line and the next (from 44.056 N 116.811 W to 43.576 N 116.456 W) | A 150 / SFC | 44.107 N 116.591 W | Alpine, both |
| same | G 160 (no floor drawn) | 44.050 N 116.754 W | Alpine, both |
| same | G 160 / 150 | 43.950 N 116.480 W | Alpine, both |
| same | A 140 / SFC | 43.895 N 116.589 W | Alpine, both |
| same, by the field | G 160 / 110 over A 100 / SFC | 43.778 N 116.246 W | Alpine, both |
| Inside the V of the second line | A 160 / SFC | 43.961 N 116.810 W | Alpine, both |
| Corridor between the V's lower arm (to 43.812 N 117.057 W) and the last line (to 43.710 N 117.104 W) | A 090 / 050, then 040 / SFC with no letter, then G 160 / 100 | 43.765 N 116.984 W; 43.680 N 116.979 W; 43.679 N 116.916 W | Alpine, both |
| same, **in `BOI_120S` *(New)*** | A 100 / SFC, then G 160 / 100 | 43.758 N 116.963 W; 43.679 N 116.916 W | Alpine, both |
| Everywhere else: east of the field, and south-west | G 160 / SFC (three labels) | 43.992 N 115.840 W; 43.734 N 115.656 W; 43.292 N 116.785 W | Sage, both |

Two things follow. **Strata:** vNAS puts Sage over Alpine above 10,000, 11,000 or 15,000 in three
of the north-west wedges; VATGlasses gives Alpine all of it to 16,400. **Lateral:** the north wedge's
eastern side runs down 116.151 to 116.180 W, **2 to 3.4 NM east** of VATGlasses' dividing line, so a
strip VATGlasses gives Sage is labelled Alpine. One wedge holds several labels at different ranges
from the field, so something else divides it, perhaps the range ring map `BOI_007S`, which was not
read. And the country west of the field between the corridor's southern line and VATGlasses'
south-west line carries **no label at all** in east flow.

**West flow** (`16_BOI28 Split` and `BOI_012S`). One long line encloses the south-east: from the south
edge at 43.286 N 116.034 W to the field, round the north of the field, north along about 116.17 W to
43.979 N, then east-south-east through 43.896 N 115.840 W and 43.806 N 115.571 W to the east edge at
43.725 N 115.328 W. Two smaller lines cut boxes off the east and south-east edges. Alpine labels lie
only inside that line:

| Where | Label | Position | VATGlasses at that point |
|---|---|---|---|
| Inside the long line | A 100 / SFC; G 160 / 110 | 43.830 N 115.975 W; 43.801 N 115.809 W | Alpine, both |
| same, south | A 140 / SFC; A 100 / SFC; G 160 / 110; G 160 / 150; A 150 / SFC | 43.488 N 115.718 W; 43.322 N 116.023 W; 43.356 N 116.086 W; 43.330 N 115.813 W; 43.341 N 115.565 W | Alpine, both |
| East box; south-east box; by it | A 160 / SFC; A 160 / SFC; G 160 (no floor drawn) | 43.472 N 115.510 W; 43.222 N 115.634 W; 43.266 N 115.444 W | Alpine, both |
| On the long line, just north of the field | A 070 / SFC; G 160 / 080 | 43.681 N 116.246 W; 43.659 N 116.305 W | **Sage**, both |
| **North-east, outside the long line** | **G 160 / SFC** | 43.995 N 115.757 W | **Alpine**, both |
| North-west | G 160 / SFC | 43.996 N 116.620 W | Sage, both |
| **South-west** | **G 160 / SFC** | 43.259 N 116.792 W | **Alpine**, both |

So in west flow vNAS and VATGlasses disagree **laterally in two places** as well as on the strata:
the north-east, beyond the line from 43.979 N 116.161 W to 43.725 N 115.328 W, is Sage in vNAS and
Alpine in VATGlasses; and the south between the long line's first leg (field to 43.286 N 116.034 W)
and VATGlasses' south-west line is Sage in vNAS and Alpine in VATGlasses. The two labels on the line
just north of the field read Alpine to 7,000 and Sage above 8,000, where VATGlasses gives Sage the
whole column; which side of the line they label is not certain.

**Ceilings.** Every vNAS Boise label tops out at **160**; every VATGlasses Boise block at **FL164**.
Whether that is 16,000 against 16,400 or two ways of writing one limit is not settled by either.

**Dates.** The altitude maps are 2024-05-18 and the split maps 2024-08-27; VATGlasses' ZLC data last
changed upstream on 2026-07-12. **Newer is not the same as right**: VATGlasses is drawn from the
facility's sector file and vNAS is what the facility edits, and neither says which Boise sectorisation
is in force. `BOI_120S` is titled *(New)* and differs from `BOI_011S` in one wedge only.

**Outline and the Mountain Home lobe.** `04_APPROACH_CONTROL_BOUNDARIES` holds the Boise outline
the deck draws to 0.09 NM. It **also** draws the lobe SimAware carries and VATGlasses does not (the
section above): from 43.283 N 116.033 W south-east to **43.035 N 115.633 W**, then north-east to
43.173 N 115.459 W, reaching **9.9 NM** beyond the VATGlasses edge. `BOI_005S - MOUNTAIN HOME SHELF`
draws the straight line 43.285 N 116.034 W to 43.173 N 115.459 W, which is the VATGlasses edge, and
continues south-east. So the lobe is a closed shape between Boise's edge and Mountain Home's, in a
map of every approach control. The title of `BOI_005S` suggests a shelf, which would be shared or
stratified airspace; **whose it is, and at what altitudes, no map here says.** Named, not resolved.

Four Boise maps (`BOI_005S`, `011S`, `012S`, `120S`) carry a small symbol at 44.711 N 113.732 W,
about 130 NM east-north-east of the field. It is not a boundary and was ignored.

### Bozeman

- **The outline agrees.** `STARS-BZN_BNDRY` draws the Bozeman outline: the deck's outline lies within
  0.5 NM of it for 99% of its length, worst 0.66 NM, and the map carries 99% of the upper block's
  (`B1Z` 7,500 to 16,400) edge. `BZN APCH AIRSPACE` holds it to 0.56 NM, and
  `04_APPROACH_CONTROL_BOUNDARIES` to 0.07 NM.
- **What VATGlasses has that the maps do not.** The lower block (`B1Z` surface to 7,400) carries a
  cut line from the field north to the boundary along about 111.15 W, which is how the dataset carves
  the tower (`B1L`) out of it; no vNAS map draws it, and no map draws the tower shape. That is the
  27% of the lower block's edge the maps do not carry, and it is not a disagreement.
- **What the maps have that VATGlasses does not.** `STARS-BZN_BNDRY` draws dashed lines inside the
  east of the area, from about 46.23 N 111.05 W round to 45.67 N 110.80 W and south along 110.72 W
  to 45.23 N, and a closed shape between about 45.6 and 46.0 N and 110.7 and 110.3 W, with lines
  running on east past the boundary to 109.34 W. None is a block edge (up to about 17 NM from one),
  none carries a label, and what they bound is not established. `BZN APCH AIRSPACE` adds fixes,
  navaids, a restricted area and the neighbouring Center lines around the outline.

### What this changes, and what it does not

- **Nothing in either deck.** The scope still draws the VATGlasses union, with VATGlasses credited.
- **S56 and Bozeman:** moving the outline onto `04_APPROACH_CONTROL_BOUNDARIES` would change the
  citation and the change detector, not a vertex. The S56 sector edges are confirmed in both flows,
  with the one southern South-flow line and the Alpine flow question named above.
- **Boise:** moving onto vNAS is **not** a re-citation. It replaces a two-sector lateral split with a
  wedge-and-stratum split, changes which sector owns the north-east and south in west flow, and
  leaves the lobe's owner open. That is a decision about what the deck teaches, and it is the owner's.
- **Altitudes stay with VATGlasses** for the decks, as before. The Boise labels are the one place a
  vNAS map states strata, and they disagree with it.
